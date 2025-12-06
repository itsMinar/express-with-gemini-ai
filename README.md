# Express App with Gemini AI Integration - Quick Start Guide

## 🚀 Getting Your API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

## 🔧 Setup

1. **Add your API key to `.env` file:**

   ```bash
   GEMINI_API_KEY="your-actual-api-key-here"
   ```

2. **Start the server:**
   ```bash
   bun run dev
   ```

## 📡 Available AI Endpoints

All endpoints are available at `http://localhost:8000/api/v1/ai`

### 1. Generate Text

**POST** `/api/v1/ai/generate`

Generate text from a single prompt.

**Request Body:**

```json
{
  "prompt": "Write a short poem about coding",
  "model": "gemini-2.5-flash",
  "temperature": 0.7,
  "maxOutputTokens": 1000
}
```

**Response:**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "text": "Generated text here...",
    "usageMetadata": {
      "promptTokenCount": 10,
      "candidatesTokenCount": 50,
      "totalTokenCount": 60
    }
  },
  "message": "Text generated successfully"
}
```

---

### 2. Chat Completion

**POST** `/api/v1/ai/chat`

Have a conversation with AI using message history.

**Request Body:**

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello! What's the weather like?"
    },
    {
      "role": "assistant",
      "content": "I don't have access to real-time weather data."
    },
    {
      "role": "user",
      "content": "Can you tell me a joke instead?"
    }
  ],
  "model": "gemini-1.5-flash",
  "temperature": 0.9
}
```

---

### 3. Summarize Content

**POST** `/api/v1/ai/summarize`

Summarize long content into a concise summary.

**Request Body:**

```json
{
  "content": "Your long content here... (can be articles, documents, etc.)",
  "maxLength": 200,
  "model": "gemini-1.5-flash"
}
```

**Response:**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "summary": "Concise summary here...",
    "originalLength": 5000,
    "summaryLength": 150
  }
}
```

---

### 4. Analyze Text

**POST** `/api/v1/ai/analyze`

Analyze and classify text content.

**Request Body:**

```json
{
  "text": "This product is amazing! I love it so much.",
  "categories": ["positive", "negative", "neutral"],
  "model": "gemini-1.5-flash"
}
```

---

### 5. Stream Text (Real-time)

**POST** `/api/v1/ai/stream`

Get streaming AI responses in real-time using Server-Sent Events.

**Request Body:**

```json
{
  "prompt": "Write a long story about a space adventure",
  "model": "gemini-1.5-flash"
}
```

**Response:** Server-Sent Events stream

```
data: {"chunk":"Once upon"}
data: {"chunk":" a time"}
data: {"chunk":" in space..."}
data: {"done":true}
```

## 🎯 Model Options

- `gemini-2.5-flash` - Fast and efficient (recommended for most tasks)
- `gemini-2.5-pro` - More capable for complex tasks

## ⚙️ Optional Parameters

- `temperature` (0-2): Controls randomness. Lower = more focused, Higher = more creative
- `maxOutputTokens` (1-8192): Maximum length of generated text
- `topP` (0-1): Nucleus sampling parameter
- `topK` (1-40): Top-k sampling parameter

## 🧪 Testing with cURL

```bash
# Generate Text
curl -X POST http://localhost:8000/api/v1/ai/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Explain quantum computing in simple terms"
  }'

# Chat Completion
curl -X POST http://localhost:8000/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Hello!"},
      {"role": "assistant", "content": "Hi! How can I help?"},
      {"role": "user", "content": "Tell me about Node.js"}
    ]
  }'
```

## 🛡️ Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation Error",
  "errors": ["Prompt is required"],
  "hints": "Please provide all the required fields"
}
```

Common error codes:

- `400` - Validation error or content blocked by safety filters
- `401` - Invalid or missing API key
- `429` - Rate limit exceeded
- `500` - AI service error

## 📝 Notes

- All endpoints use Zod validation for request bodies
- Responses follow the existing ApiResponse format
- Rate limiting is applied via global limiter
- Safety filters are enabled to block harmful content
