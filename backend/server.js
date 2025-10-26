require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const natural = require('natural');
const { OpenAI } = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const os = require('os');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

// Multer setup
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, os.tmpdir()),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, unique + path.extname(file.originalname).toLowerCase());
    }
  }),
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only .pdf and .docx files are allowed'));
    }
    cb(null, true);
  }
});

// --- AI Provider Configuration ---

// OpenRouter init (priority)
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
let openai = null; // This will be used for either OpenRouter or OpenAI

if (OPENROUTER_API_KEY) {
  openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: OPENROUTER_API_KEY,
    defaultHeaders: {
      "HTTP-Referer": process.env.YOUR_SITE_URL || 'http://localhost:3000', // Optional, for OpenRouter rankings
      "X-Title": process.env.YOUR_SITE_NAME || 'AI Resume Maker', // Optional, for OpenRouter rankings
    },
  });
  process.env.OPENAI_CHAT_MODEL = 'deepseek/deepseek-chat-v3.1:free'; // Set the model for OpenRouter
} else {
  // Fallback to standard OpenAI config if OpenRouter is not used
const OPENAI_KEY = process.env.OPENAI_API_KEY || '';
if (OPENAI_KEY && process.env.OPENAI_CHAT_MODEL) {
  openai = new OpenAI({ apiKey: OPENAI_KEY });
} else if (OPENAI_KEY) {
  console.log("⚠️ OpenAI API key found, but OPENAI_CHAT_MODEL is not set. OpenAI features will be disabled.");
}
}

// Gemini AI init (cloud, optional)
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || '';
let genAI = null;
let geminiModel = null;
if (GOOGLE_API_KEY) {
  genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
  geminiModel = genAI.getGenerativeModel({ model: "gemini-pro" });
} else {
  console.log("⚠️ Google Gemini API key not found, Gemini features will be disabled.");
}

// === GPT4All Local API Config ===
const API_BASE = process.env.OPENAI_API_BASE || 'http://localhost:4891/v1';
let LOCAL_MODEL = process.env.OPENAI_MODEL || 'none'; // Default to none, let detection find a model

// Detect local models automatically
async function detectLocalModel() {
  try {
    const res = await fetch(`${API_BASE}/models`);
    const data = await res.json();
    if (data?.data?.length) {
      const mistral = data.data.find(m => m.id.includes('mistral'));
      if (mistral) {
        LOCAL_MODEL = mistral.id;
        console.log(`✅ Using local model: ${LOCAL_MODEL}`);
      } else {
        // If no mistral model is found, explicitly set to 'none'
        LOCAL_MODEL = 'none';
        console.warn(`⚠️ Mistral model not found. Local AI features will be disabled.`);
      }
    } else {
      LOCAL_MODEL = 'none';
      console.warn('⚠️ No local models found. Local AI features will be disabled.');
    }
  } catch (err) {
    LOCAL_MODEL = 'none'; // Set a fallback value
    console.error("❌ Could not fetch models from GPT4All:", err.message);
  }
}
// detectLocalModel(); // Comment this out to prevent the check on startup
// detectLocalModel(); // This is correctly commented out. Keep it this way to prevent startup crashes.

/**
 * Helper for local LLM generation.
 * @param {string} prompt The prompt for the local model.
 * @returns {Promise<string>} The generated text.
 */
async function localGenerate(prompt) {
  if (LOCAL_MODEL === 'none') {
    throw new Error("Local model is not available.");
  }
  try {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LOCAL_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.6
      })
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No output";
  } catch (err) {
    console.error("Local model failed:", err.message);
    throw new Error("Local model generation failed.");
  }
}

// Determine the single AI provider to use based on priority.
let activeAiProvider = 'none';
if (OPENROUTER_API_KEY && openai) {
  activeAiProvider = 'openrouter';
  console.log(`✅ Using OpenRouter AI as the active provider with model: ${process.env.OPENAI_CHAT_MODEL}`);
} else if (geminiModel) {
  activeAiProvider = 'gemini';
  console.log('✅ Using Gemini AI as the active provider.');
} else if (openai) {
  activeAiProvider = 'openai';
  console.log('✅ Using OpenAI as the active provider.');
} else if (LOCAL_MODEL !== 'none') {
  activeAiProvider = 'local';
  console.log('✅ Using Local AI as the active provider.');
} else {
  console.error('❌ No AI provider is configured. Please set up OpenRouter, Gemini, OpenAI, or a local model.');
}

/**
 * A centralized function to generate text from an AI model.
 * It uses the single, pre-configured AI provider.
 * @param {string} prompt The prompt to send to the AI.
 * @param {object} options Options for the AI call (e.g., model, max_tokens).
 * @returns {Promise<string>} The AI-generated text.
 */
async function generateAiText(prompt, options = {}) {
  if (activeAiProvider === 'gemini') {
    const generationConfig = {
      temperature: options.temperature,
      maxOutputTokens: options.max_tokens,
    };
    const result = await geminiModel.generateContent(prompt, generationConfig);
    const response = await result.response;
    return response.text();
  } else if (activeAiProvider === 'openai' || activeAiProvider === 'openrouter') {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_CHAT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: options.temperature || 0.7,
      max_tokens: options.max_tokens || 500,
    });
    return completion.choices[0]?.message?.content || '';
  } else if (activeAiProvider === 'local') {
    return localGenerate(prompt);
  }

  throw new Error("No AI provider is configured or available.");
}

// === Utilities ===
async function extractTextFromPdf(filePath) {
  const data = await pdf(fs.readFileSync(filePath));
  return data.text || '';
}
async function extractTextFromDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value || '';
}
function cleanText(text) {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
}
function computeTfidfCosine(docA, docB) {
  const tfidf = new natural.TfIdf();
  tfidf.addDocument(docA);
  tfidf.addDocument(docB);
  const vocabSet = new Set();
  for (let i = 0; i < 2; i++) {
    tfidf.listTerms(i).forEach(item => vocabSet.add(item.term));
  }
  const vocab = Array.from(vocabSet);
  const vec = (docIndex) => vocab.map(term => tfidf.tfidf(term, docIndex));
  const v1 = vec(0);
  const v2 = vec(1);
  const dot = v1.reduce((s, val, i) => s + val * v2[i], 0);
  const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  const denom = norm(v1) * norm(v2);
  if (denom === 0) return 0;
  return dot / denom;
}
function safeUnlink(filepath) {
  try {
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  } catch (e) {
    console.warn('Failed to remove temp file', filepath, e.message);
  }
}

/**
 * Extracts text from a file object provided by Multer.
 * @param {object} file The Multer file object.
 * @returns {Promise<string>} The extracted and cleaned text.
 */
async function extractTextFromFile(file) {
  if (!file) return '';
  const fp = file.path;
  let text = '';
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.pdf') text = await extractTextFromPdf(fp);
  else if (ext === '.docx') text = await extractTextFromDocx(fp);
  safeUnlink(fp); // Clean up the temp file immediately
  return cleanText(text);
}

// === ROUTES ===
app.get('/health', (req, res) => res.json({ status: 'ok', model: LOCAL_MODEL }));

app.post('/upload', upload.single('resume'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const resumeText = await extractTextFromFile(req.file);
    return res.json({ resume_text: resumeText, resume_preview: resumeText.slice(0, 2000) });
  } catch (err) {
    console.error('Upload parse error:', err);
    return res.status(500).json({ error: 'Failed to parse uploaded file' });
  }
});

app.post('/match', upload.single('resume'), async (req, res) => {
  try {
    let resumeText = '';
    if (req.file) {
      resumeText = await extractTextFromFile(req.file);
    } else if (req.body && req.body.resume_text) {
      resumeText = cleanText(req.body.resume_text);
    }
    const jobDescription = cleanText(req.body?.job_description || '');
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'Both resume and job_description are required' });
    }
    try {
      const sim = computeTfidfCosine(resumeText, jobDescription);
      const score = Number((sim * 100).toFixed(2));
      return res.json({
        match_score: score,
        resume_preview: resumeText.slice(0, 2000)
      });
    } catch (e) {
      console.error('TF-IDF calculation failed:', e);
      return res.status(500).json({ error: 'Failed to calculate match score.' });
    }
  } catch (err) {
    console.error('Match error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/suggest', async (req, res) => {
  const resumeText = cleanText(req.body?.resume_text || '');
  const jobDescription = cleanText(req.body?.job_description || '');
  
  if (resumeText.length > 5000 || jobDescription.length > 2000) {
    return res.status(400).json({ error: 'resume_text and job_description must be shorter' });
  }
  if (!resumeText || !jobDescription) return res.status(400).json({ error: 'resume_text and job_description required' });

  const systemPrompt = 'You are an expert resume editor.';
  const prompt = `${systemPrompt} Improve the resume to better match the job description.
Return two sections, each starting with a title on a new line: "IMPROVED RESUME:" and "SUGGESTIONS:".

Do not exceed 500 words.

Job Description:
${jobDescription}

Original Resume:
${resumeText}`;

  try {
    const suggestions = await generateAiText(prompt, { temperature: 0.6, max_tokens: 500 });
    return res.json({ ai_suggestions: suggestions });
  } catch (e) {
    console.error("Suggest endpoint failed:", e.message);
    return res.status(500).json({ error: "AI request failed" });
  }
});

app.post('/interview', async (req, res) => {
  const role = req.body?.role || 'Software Engineer';
  const answer = cleanText(req.body?.answer || '');

  if (!role) {
    return res.status(400).json({ error: 'Role is a required field.' });
  }

  let prompt;
  if (answer) {
    // User has provided an answer, so we need to generate feedback
    prompt = `You are an expert interview coach. The user is interviewing for a "${role}" position.
    Provide constructive feedback on their answer. Be encouraging but specific.
    Keep the feedback concise (under 150 words).
    
    User's Answer:
    "${answer}"`;
  } else {
    // User is requesting a new question
    prompt = `You are an expert interview coach. Generate one behavioral or technical interview question for a "${role}" position.
    Do not ask for code, just a conceptual question.`;
  }

  try {
    const aiResponse = await generateAiText(prompt, { temperature: 0.7, max_tokens: 250 });
    if (answer) {
      return res.json({ feedback: aiResponse });
    } else {
      return res.json({ question: aiResponse });
    }
  } catch (e) {
    console.error("Interview endpoint failed:", e.message);
    return res.status(500).json({ error: e.message || "AI request failed" });
  }
});

// Error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: `File too large. Max size is ${MAX_FILE_BYTES / (1024 * 1024)}MB.` });
  }
  if (err) {
    console.error('Unhandled error', err);
    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  }
  next();
});

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => console.log(`🚀 Resume AI backend running on port ${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please stop the other process or use a different port.`);
    process.exit(1);
  } else {
    console.error('An unexpected error occurred during server startup:', err);
    process.exit(1);
  }
});
