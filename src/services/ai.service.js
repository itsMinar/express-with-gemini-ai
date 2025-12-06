const {
  genAI,
  AI_MODELS,
  DEFAULT_GENERATION_CONFIG,
  SAFETY_SETTINGS,
} = require('../config/ai.config');
const {
  sanitizePrompt,
  formatChatHistory,
  handleAIError,
} = require('../utils/ai.utils');

/**
 * AI Service - Core AI operations using Google Gemini
 */
class AIService {
  /**
   * Generate text from a single prompt
   * @param {string} prompt - User prompt
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} AI response
   */
  async generateText(prompt, options = {}) {
    try {
      const sanitizedPrompt = sanitizePrompt(prompt);

      const model = genAI.getGenerativeModel({
        model: options.model || AI_MODELS.FLASH,
        generationConfig: {
          ...DEFAULT_GENERATION_CONFIG,
          ...options.generationConfig,
        },
        safetySettings: SAFETY_SETTINGS,
      });

      const result = await model.generateContent(sanitizedPrompt);
      const response = result.response;

      return {
        text: response.text(),
        usageMetadata: response.usageMetadata,
        candidates: response.candidates,
      };
    } catch (error) {
      throw handleAIError(error);
    }
  }

  /**
   * Chat completion with conversation history
   * @param {Array} messages - Array of message objects [{role: 'user'|'assistant', content: 'text'}]
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} AI response
   */
  async chatCompletion(messages, options = {}) {
    try {
      if (!Array.isArray(messages) || messages.length === 0) {
        throw new Error('Messages must be a non-empty array');
      }

      const model = genAI.getGenerativeModel({
        model: options.model || AI_MODELS.FLASH,
        generationConfig: {
          ...DEFAULT_GENERATION_CONFIG,
          ...options.generationConfig,
        },
        safetySettings: SAFETY_SETTINGS,
      });

      // Get the last message (current user message)
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role !== 'user') {
        throw new Error('Last message must be from user');
      }

      // Format chat history (all messages except the last one)
      const history = formatChatHistory(messages.slice(0, -1));

      // Start chat with history
      const chat = model.startChat({
        history,
      });

      // Send the current message
      const result = await chat.sendMessage(lastMessage.content);
      const response = result.response;

      return {
        text: response.text(),
        usageMetadata: response.usageMetadata,
        candidates: response.candidates,
      };
    } catch (error) {
      throw handleAIError(error);
    }
  }

  /**
   * Summarize content
   * @param {string} content - Content to summarize
   * @param {Object} options - Summarization options
   * @returns {Promise<Object>} Summary
   */
  async summarizeContent(content, options = {}) {
    try {
      const sanitizedContent = sanitizePrompt(content);
      const maxLength = options.maxLength || 200;

      const prompt = `Please provide a concise summary of the following content in approximately ${maxLength} words:\n\n${sanitizedContent}`;

      return await this.generateText(prompt, {
        ...options,
        generationConfig: {
          temperature: 0.3, // Lower temperature for more focused summaries
          maxOutputTokens: Math.ceil(maxLength * 1.5),
        },
      });
    } catch (error) {
      throw handleAIError(error);
    }
  }

  /**
   * Analyze and classify text
   * @param {string} text - Text to analyze
   * @param {Array} categories - Categories to classify into
   * @param {Object} options - Analysis options
   * @returns {Promise<Object>} Analysis result
   */
  async analyzeText(text, categories = [], options = {}) {
    try {
      const sanitizedText = sanitizePrompt(text);

      let prompt = `Analyze the following text and provide insights:\n\n${sanitizedText}`;

      if (categories.length > 0) {
        prompt += `\n\nClassify this text into one of these categories: ${categories.join(', ')}`;
      }

      return await this.generateText(prompt, {
        ...options,
        generationConfig: {
          temperature: 0.2, // Lower temperature for more consistent analysis
        },
      });
    } catch (error) {
      throw handleAIError(error);
    }
  }

  /**
   * Generate streaming response
   * @param {string} prompt - User prompt
   * @param {Object} options - Generation options
   * @returns {AsyncGenerator} Streaming response
   */
  async *generateStream(prompt, options = {}) {
    try {
      const sanitizedPrompt = sanitizePrompt(prompt);

      const model = genAI.getGenerativeModel({
        model: options.model || AI_MODELS.FLASH,
        generationConfig: {
          ...DEFAULT_GENERATION_CONFIG,
          ...options.generationConfig,
        },
        safetySettings: SAFETY_SETTINGS,
      });

      const result = await model.generateContentStream(sanitizedPrompt);

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        yield chunkText;
      }
    } catch (error) {
      throw handleAIError(error);
    }
  }
}

module.exports = new AIService();
