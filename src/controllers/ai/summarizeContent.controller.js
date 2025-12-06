const { asyncHandler } = require('../../utils/asyncHandler');
const CustomError = require('../../utils/Error');
const { ApiResponse } = require('../../utils/ApiResponse');
const { summarizeContentSchema } = require('../../schemas/ai.schemas');
const aiService = require('../../services/ai.service');

const summarizeContent = asyncHandler(async (req, res, next) => {
  const parsedBody = summarizeContentSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const error = CustomError.badRequest({
      message: 'Validation Error',
      errors: parsedBody.error.errors.map((err) => err.message),
      hints: 'Please provide all the required fields',
    });

    return next(error);
  }

  const { content, maxLength, model } = parsedBody.data;

  // Summarize content using AI service
  const result = await aiService.summarizeContent(content, {
    maxLength,
    model,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        summary: result.text,
        originalLength: content.length,
        summaryLength: result.text.length,
        usageMetadata: result.usageMetadata,
        links: {
          self: '/ai/summarize',
          generate: '/ai/generate',
          chat: '/ai/chat',
        },
      },
      'Content summarized successfully'
    )
  );
});

module.exports = summarizeContent;
