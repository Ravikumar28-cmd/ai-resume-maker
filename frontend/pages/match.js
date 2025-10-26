import { useState } from 'react'
import api from '../services/api'
import FileInput from '../components/FileInput'

export default function Match() {
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDesc, setJobDesc] = useState('')
  const [score, setScore] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); // Clear previous errors
    if (!resumeFile || !jobDesc.trim()) {
      setError('Please upload a resume and paste the job description.');
      return
    }

    setLoading(true)
    try {
      const form = new FormData()
      form.append('resume', resumeFile)
      form.append('job_description', jobDesc)

      const res = await api.post('/match', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setScore(res.data.match_score)
      setPreview(res.data.resume_preview || '')
    } catch (err) {
      console.error('Error matching resume:', err)
      setError(err?.response?.data?.error || 'Error matching resume to job description.');
    } finally {
      setLoading(false)
    }
  }

  const resetMatch = () => {
    setResumeFile(null)
    setJobDesc('')
    setScore(null)
    setPreview('')
    setError('')
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Resume Matcher</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <FileInput onFile={setResumeFile} file={resumeFile}/>

          {/* Job Description */}
          <div>
            <label htmlFor="job-desc-matcher" className="block text-sm font-medium text-gray-700">Job Description</label>
            <textarea
              id="job-desc-matcher"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              rows={8}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste job description here..."
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Matching...' : 'Match'}
            </button>
            <button
              type="button"
              onClick={resetMatch}
              className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      {/* Match Result */}
      {score !== null && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Match Result</h3>
          <div className="text-center">
            <p className="text-lg font-medium text-gray-600">Match Score</p>
            <p className="text-6xl font-bold text-blue-600 my-2">{score}%</p>
          </div>

          <div className="mt-3">
            <h4 className="text-md font-semibold">Resume Preview</h4>
            <pre className="mt-1 text-sm max-h-64 overflow-auto bg-gray-50 p-3 rounded border">
              {preview}
            </pre>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            Tip: Copy the preview to the AI Suggestions page to get an improved resume.
          </p>
        </div>
      )}
    </div>
  )
}
