# AI Resume Maker

This is a full-stack application designed to help users improve their resumes and prepare for job interviews using the power of Large Language Models (LLMs).

The project is divided into two main parts:

-   **`frontend/`**: A Next.js application that provides the user interface.
-   **`backend/`**: An Express.js server that handles file processing, business logic, and communication with AI services.

## Core Features

-   **📄 Resume & Job Description Analysis**: Upload a resume and paste a job description to get a compatibility score.
-   **🤖 AI-Powered Suggestions**: Receive concrete suggestions on how to tailor your resume to a specific job opening.
-   **🎙️ Interactive Interview Coach**: Practice for interviews with an AI that asks relevant questions and provides constructive feedback on your answers.

## Tech Stack

-   **Backend**: Node.js, Express.js, `multer` for file uploads, `pdf-parse` and `mammoth` for text extraction.
-   **Frontend**: Next.js, React, Tailwind CSS, `axios` for API requests.
-   **AI Integration**: Flexible backend support for OpenRouter, Google Gemini, OpenAI, and local models.

## Project Structure

```
AI-Resume-Maker/
├── backend/
│   ├── node_modules/
│   ├── .env
│   ├── package.json
│   └── server.js
│   └── README.md  <-- Backend specific instructions
├── frontend/
│   ├── node_modules/
│   ├── .env.local
│   ├── package.json
│   └── pages/
│   └── README.md  <-- Frontend specific instructions
└── README.md      <-- This file (Project overview)
```

## Getting Started

To run this project, you will need to set up and run both the backend and the frontend services in separate terminal windows.

### 1. Backend Setup

First, navigate to the `backend` directory and follow the instructions in its README file to install dependencies, configure your `.env` file with API keys, and start the server.

➡️ **Backend Setup Instructions**

### 2. Frontend Setup

Next, navigate to the `frontend` directory and follow the instructions in its README file to install dependencies, configure the API URL, and start the development server.

➡️ **Frontend Setup Instructions**