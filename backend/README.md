# AI Resume Maker - Backend

This is the backend server for the AI Resume Maker application. It provides a set of APIs to handle resume parsing, job description matching, AI-powered suggestions, and an interactive interview coach.

## Features

-   **Resume Parsing**: Extracts text from uploaded `.pdf` and `.docx` files.
-   **Job Matching**: Calculates a similarity score between a resume and a job description using TF-IDF.
-   **AI-Powered Suggestions**: Leverages a large language model (LLM) to provide suggestions for improving a resume based on a job description.
-   **AI Interview Coach**: Generates interview questions and provides feedback on user answers.
-   **Flexible AI Provider Support**: Integrates with multiple AI services with a configurable priority system:
    1.  OpenRouter
    2.  Google Gemini
    3.  OpenAI
    4.  Local LLMs (via an OpenAI-compatible API like GPT4All)

## Prerequisites

-   Node.js (v16 or later recommended)
-   npm

## Installation

1.  Clone the repository.
2.  Navigate to the `backend` directory.
3.  Install the dependencies:

```bash
npm install
```

## Configuration

The server is configured using environment variables. Create a `.env` file in the `backend` directory and add the necessary configuration.

```.env
# --- Server Port ---
PORT=5001

# --- AI Provider Configuration ---
# The server uses the first available provider in this order: OpenRouter, Google Gemini, OpenAI, Local LLM.

# 1. OpenRouter (Highest Priority)
# Get your key from https://openrouter.ai/
OPENROUTER_API_KEY="your_openrouter_key"
YOUR_SITE_URL="http://localhost:3000" # Your frontend URL for OpenRouter ranking
YOUR_SITE_NAME="AI Resume Maker"

# 2. Google Gemini (Second Priority)
# Get your key from Google AI Studio
GOOGLE_API_KEY="your_gemini_api_key"

# 3. OpenAI (Third Priority)
# Get your key from https://platform.openai.com/
OPENAI_API_KEY="your_openai_api_key"
OPENAI_CHAT_MODEL="gpt-3.5-turbo" # Or any other model you have access to

# 4. Local LLM (Lowest Priority)
# For use with local model servers like GPT4All that provide an OpenAI-compatible API.
# The server will attempt to auto-detect a 'mistral' model.
OPENAI_API_BASE="http://localhost:4891/v1"
```

## Running the Server

To start the development server with hot-reloading (using `nodemon`):

```bash
npm run dev
