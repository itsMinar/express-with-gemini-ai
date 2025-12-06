const { asyncHandler } = require('../../utils/asyncHandler');
const CustomError = require('../../utils/Error');
const { generateTextSchema } = require('../../schemas/ai.schemas');
const aiService = require('../../services/ai.service');

const streamText = asyncHandler(async (req, res, next) => {
  const parsedBody = generateTextSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const error = CustomError.badRequest({
      message: 'Validation Error',
      errors: parsedBody.error.errors.map((err) => err.message),
      hints: 'Please provide all the required fields',
    });

    return next(error);
  }

  const { prompt, model, temperature, maxOutputTokens } = parsedBody.data;

  // Set headers for streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    // Stream text using AI service
    const stream = aiService.generateStream(prompt, {
      model,
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    });

    for await (const chunk of stream) {
      // Send each chunk as Server-Sent Event
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }

    // Send completion event
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    // Send error event
    res.write(
      `data: ${JSON.stringify({ error: error.message || 'Streaming error' })}\n\n`
    );
    res.end();
  }
});

module.exports = streamText;
