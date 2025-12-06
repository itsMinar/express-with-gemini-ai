const { asyncHandler } = require('../../utils/asyncHandler');
const CustomError = require('../../utils/Error');
const { ApiResponse } = require('../../utils/ApiResponse');
const { chatCompletionSchema } = require('../../schemas/ai.schemas');
const aiService = require('../../services/ai.service');

const chatCompletion = asyncHandler(async (req, res, next) => {
  const parsedBody = chatCompletionSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const error = CustomError.badRequest({
      message: 'Validation Error',
      errors: parsedBody.error.errors.map((err) => err.message),
      hints: 'Please provide all the required fields',
    });

    return next(error);
  }

  const { messages, model, temperature, maxOutputTokens } = parsedBody.data;

  // Generate chat completion using AI service
  const result = await aiService.chatCompletion(messages, {
    model,
    generationConfig: {
      temperature,
      maxOutputTokens,
    },
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...result,
        messageCount: messages.length,
        links: {
          self: '/ai/chat',
          generate: '/ai/generate',
          summarize: '/ai/summarize',
        },
      },
      'Chat completion generated successfully'
    )
  );
});

module.exports = chatCompletion;
