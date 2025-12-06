const { z } = require('zod');

// Generate text schema
const generateTextSchema = z.object({
  prompt: z
    .string({ message: 'Prompt is required' })
    .min(1, { message: 'Prompt cannot be empty' })
    .max(30000, { message: 'Prompt is too long (max 30,000 characters)' }),
  model: z.enum(['gemini-2.5-flash', 'gemini-2.5-pro']).optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxOutputTokens: z.number().min(1).max(8192).optional(),
});

// Chat completion schema
const chatCompletionSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant'], {
          message: 'Role must be either "user" or "assistant"',
        }),
        content: z
          .string({ message: 'Message content is required' })
          .min(1, { message: 'Message content cannot be empty' }),
      })
    )
    .min(1, { message: 'At least one message is required' }),
  model: z.enum(['gemini-2.5-flash', 'gemini-2.5-pro']).optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxOutputTokens: z.number().min(1).max(8192).optional(),
});

// Summarize content schema
const summarizeContentSchema = z.object({
  content: z
    .string({ message: 'Content is required' })
    .min(10, { message: 'Content must be at least 10 characters' })
    .max(30000, { message: 'Content is too long (max 30,000 characters)' }),
  maxLength: z
    .number()
    .min(50)
    .max(1000)
    .optional()
    .default(200)
    .describe('Maximum length of summary in words'),
  model: z.enum(['gemini-2.5-flash', 'gemini-2.5-pro']).optional(),
});

// Analyze text schema
const analyzeTextSchema = z.object({
  text: z
    .string({ message: 'Text is required' })
    .min(1, { message: 'Text cannot be empty' })
    .max(30000, { message: 'Text is too long (max 30,000 characters)' }),
  categories: z
    .array(z.string())
    .optional()
    .describe('Optional categories to classify the text into'),
  model: z.enum(['gemini-2.5-flash', 'gemini-2.5-pro']).optional(),
});

module.exports = {
  generateTextSchema,
  chatCompletionSchema,
  summarizeContentSchema,
  analyzeTextSchema,
};
