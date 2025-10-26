// services/api.js
import axios from 'axios'

// Use the NEXT_PUBLIC_API_URL from .env.local if available
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// Create a pre-configured axios instance
const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
