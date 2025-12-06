const { asyncHandler } = require('../../utils/asyncHandler');
const CustomError = require('../../utils/Error');
const { ApiResponse } = require('../../utils/ApiResponse');
const { generateTextSchema } = require('../../schemas/ai.schemas');
const aiService = require('../../services/ai.service');

const generateText = asyncHandler(async (req, res, next) => {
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

  // Generate text using AI service
  const result = await aiService.generateText(prompt, {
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
        links: {
          self: '/ai/generate',
          chat: '/ai/chat',
          summarize: '/ai/summarize',
        },
      },
      'Text generated successfully'
    )
  );
});

module.exports = generateText;
