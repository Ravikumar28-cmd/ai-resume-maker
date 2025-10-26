import { useState } from 'react'
import api from '../services/api'
import ReactMarkdown from 'react-markdown'

export default function Suggest() {
  const [resumeText, setResumeText] = useState('')
  const [jobDesc, setJobDesc] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!resumeText.trim() || !jobDesc.trim()) {
      setError('Please paste your resume text and job description.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/suggest', {
        resume_text: resumeText,
        job_description: jobDesc
      })
      setResult(res.data.ai_suggestions)
    } catch (err) {
      console.error('Suggestion error:', err)
      setError(err?.response?.data?.error || 'Error getting AI suggestions')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setResumeText('');
    setJobDesc('');
    setResult(null);
    setError('');
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">AI Resume Suggestions</h2>
        <form onSubmit={handleSubmit} className="space-y-6">

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <p>{error}</p>
            </div>
          )}
          
          <div>
            <label htmlFor="resume-text-area" className="block text-sm font-medium text-gray-700">
              Resume Text
            </label>
            <textarea
              id="resume-text-area"
              rows={10}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste your resume text here..."
            />
          </div>

          <div>
            <label htmlFor="job-desc-area" className="block text-sm font-medium text-gray-700">
              Job Description
            </label>
            <textarea
              rows={8}
              id="job-desc-area"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste job description here..."
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Improving...' : 'Get Suggestions'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-slate-800 mb-4">AI Output</h3>
          {/* Using ReactMarkdown to render formatted text from the AI */}
          <div className="prose mt-2 max-w-none">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
