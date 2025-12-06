/**
 * Format AI response for consistent API output
 * @param {Object} result - Raw AI result
 * @param {Object} metadata - Additional metadata
 * @returns {Object} Formatted response
 */
const formatAIResponse = (result, metadata = {}) => {
  return {
    text: result.response?.text() || '',
    candidates: result.response?.candidates || [],
    usageMetadata: result.response?.usageMetadata || {},
    ...metadata,
  };
};

/**
 * Handle AI errors and convert to custom error format
 * @param {Error} error - Original error
 * @returns {Object} Formatted error object
 */
const handleAIError = (error) => {
  const errorMessage = error.message || 'AI service error';

  // Check for specific error types
  if (errorMessage.includes('API key')) {
    return {
      status: 401,
      message: 'Invalid or missing API key',
      errors: [errorMessage],
      hints: 'Please check your GEMINI_API_KEY in environment variables',
    };
  }

  if (errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
    return {
      status: 429,
      message: 'Rate limit exceeded',
      errors: [errorMessage],
      hints: 'Please try again later or upgrade your API plan',
    };
  }

  if (errorMessage.includes('safety')) {
    return {
      status: 400,
      message: 'Content blocked by safety filters',
      errors: [errorMessage],
      hints: 'Please modify your prompt to comply with content policies',
    };
  }

  // Default error
  return {
    status: 500,
    message: 'AI service error',
    errors: [errorMessage],
    hints: 'Please try again or contact support if the issue persists',
  };
};

/**
 * Validate and sanitize prompt input
 * @param {string} prompt - User prompt
 * @returns {string} Sanitized prompt
 */
const sanitizePrompt = (prompt) => {
  if (!prompt || typeof prompt !== 'string') {
    throw new Error('Prompt must be a non-empty string');
  }

  // Trim and limit prompt length
  const sanitized = prompt.trim();

  if (sanitized.length === 0) {
    throw new Error('Prompt cannot be empty');
  }

  if (sanitized.length > 30000) {
    throw new Error('Prompt is too long (max 30,000 characters)');
  }

  return sanitized;
};

/**
 * Format chat history for Gemini API
 * @param {Array} messages - Array of message objects
 * @returns {Array} Formatted chat history
 */
const formatChatHistory = (messages) => {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));
};

module.exports = {
  formatAIResponse,
  handleAIError,
  sanitizePrompt,
  formatChatHistory,
};
