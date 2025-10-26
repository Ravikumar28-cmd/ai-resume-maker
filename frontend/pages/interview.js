import { useState } from 'react'
import api from '../services/api'
import ReactMarkdown from 'react-markdown'

export default function Interview() {
  const [role, setRole] = useState('Software Engineer')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const getQuestion = async () => {
    setIsFetchingQuestion(true)
    setError('')
    try {
      const res = await api.post('/interview', { role })
      setQuestion(res.data.reply || res.data.question || '')
      // Clear previous results when getting a new question
      setAnswer('')
      setFeedback('')
    } catch (err) {
      console.error('Error fetching interview question:', err)
      setError(err?.response?.data?.error || 'Could not get a question from the AI.')
    } finally {
      setIsFetchingQuestion(false)
    }
  }

  const submitAnswer = async () => {
    setError('')
    if (!answer.trim()) {
      setError('Please provide an answer before submitting.')
      return
    }
    setIsSubmitting(true)
    try {
      const res = await api.post('/interview', { role, answer })
      setFeedback(res.data.reply || res.data.feedback || '')
    } catch (err) {
      console.error('Error getting feedback:', err)
      setError(err?.response?.data?.error || 'Could not get feedback from the AI.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetSession = () => {
    setRole('Software Engineer');
    setQuestion('')
    setAnswer('')
    setFeedback('')
    setError('')
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Interview Coach</h2>

        {/* Role Input */}
        <div className="space-y-3 mb-6">
          <label htmlFor="role-input" className="block text-sm font-medium text-gray-700">Role / Position</label>
          <input
            value={role}
            id="role-input"
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter role (e.g., Software Engineer)"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={getQuestion}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            disabled={isFetchingQuestion || isSubmitting}
          >
            {isFetchingQuestion ? 'Loading...' : 'Get Question'}
          </button>
          <button
            type="button"
            onClick={resetSession}
            className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      {/* Question Section */}
      {question && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-slate-800 mb-2">Question</h3>
          <p className="mt-2">{question}</p>

          <div className="mt-3">
            <label htmlFor="answer-textarea" className="block text-sm font-medium text-gray-700">Your Answer</label>
            <textarea
              rows={6}
              id="answer-textarea"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full mt-1 p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Type your answer here..."
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={submitAnswer}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                disabled={isSubmitting || isFetchingQuestion}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Answer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Section */}
      {feedback && (
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Feedback</h3>
          {/* Using ReactMarkdown to render formatted text from the AI */}
          <div className="prose mt-2 max-w-none">
            <ReactMarkdown>{feedback}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
