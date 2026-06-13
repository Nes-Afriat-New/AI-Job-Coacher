import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { fetchResumeFeedback } from '../api/resumeFeedback'
import { isAbortError } from '../lib/abortError'
import { ProgressBar } from './ProgressBar'
import type { ResumeFeedbackResponse } from '../types'

type Status = 'idle' | 'loading' | 'error'

interface ResumeFeedbackFormProps {
  resumeText: string
  jobDescription: string
}

export function ResumeFeedbackForm({ resumeText, jobDescription }: ResumeFeedbackFormProps) {
  const [feedback, setFeedback] = useState<ResumeFeedbackResponse | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const abortControllerRef = useRef<AbortController | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const controller = new AbortController()
    abortControllerRef.current = controller
    setStatus('loading')
    setFeedback(null)

    try {
      const result = await fetchResumeFeedback(resumeText, jobDescription, {
        forceRefresh: feedback !== null,
        signal: controller.signal,
      })
      setFeedback(result)
      setStatus('idle')
    } catch (error) {
      if (isAbortError(error)) {
        setStatus('idle')
        return
      }
      setStatus('error')
    } finally {
      abortControllerRef.current = null
    }
  }

  const handleStop = () => {
    abortControllerRef.current?.abort()
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="controls">
        <button type="submit" disabled={status === 'loading' || resumeText.trim() === ''}>
          {status === 'loading' ? 'Analyzing…' : feedback ? 'Get feedback again' : 'Get feedback'}
        </button>

        {status === 'loading' && (
          <button type="button" className="stop-button" onClick={handleStop}>
            Stop
          </button>
        )}
      </div>

      {status === 'loading' && <ProgressBar label="Analyzing resume" />}

      {status === 'error' && (
        <p role="alert">Something went wrong. Please try again.</p>
      )}

      {feedback && (
        <section className="card feedback" aria-label="Resume feedback">
          <FeedbackList title="Typos & grammar" items={feedback.typos} />
          <FeedbackList title="Suggestions" items={feedback.suggestions} />
          <FeedbackList
            title="Alignment with job description"
            items={feedback.alignment_notes}
          />
        </section>
      )}
    </form>
  )
}

function FeedbackList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) {
    return null
  }

  return (
    <div className="feedback-group">
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
