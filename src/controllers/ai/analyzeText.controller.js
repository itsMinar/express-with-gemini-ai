const { asyncHandler } = require('../../utils/asyncHandler');
const CustomError = require('../../utils/Error');
const { ApiResponse } = require('../../utils/ApiResponse');
const { analyzeTextSchema } = require('../../schemas/ai.schemas');
const aiService = require('../../services/ai.service');

const analyzeText = asyncHandler(async (req, res, next) => {
  const parsedBody = analyzeTextSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const error = CustomError.badRequest({
      message: 'Validation Error',
      errors: parsedBody.error.errors.map((err) => err.message),
      hints: 'Please provide all the required fields',
    });

    return next(error);
  }

  const { text, categories, model } = parsedBody.data;

  // Analyze text using AI service
  const result = await aiService.analyzeText(text, categories, {
    model,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        analysis: result.text,
        categories: categories || [],
        usageMetadata: result.usageMetadata,
        links: {
          self: '/ai/analyze',
          generate: '/ai/generate',
          chat: '/ai/chat',
        },
      },
      'Text analyzed successfully'
    )
  );
});

module.exports = analyzeText;
