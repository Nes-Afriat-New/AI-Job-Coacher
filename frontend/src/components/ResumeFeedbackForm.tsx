import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { fetchResumeFeedback } from '../api/resumeFeedback'
import type { ResumeFeedbackResponse } from '../types'

type Status = 'idle' | 'loading' | 'error'

export function ResumeFeedbackForm() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [feedback, setFeedback] = useState<ResumeFeedbackResponse | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [fileError, setFileError] = useState<string | null>(null)
  const [isReadingFile, setIsReadingFile] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('loading')
    setFeedback(null)

    try {
      const result = await fetchResumeFeedback(resumeText, jobDescription)
      setFeedback(result)
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }

    setFileError(null)
    setIsReadingFile(true)

    try {
      const { extractResumeText } = await import('../lib/extractResumeText')
      const text = await extractResumeText(file)
      setResumeText(text)
    } catch {
      setFileError(
        'Could not read that file. Please use a .txt, .md, .pdf, or .docx file.',
      )
    } finally {
      setIsReadingFile(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="resume-text">Resume</label>
      <textarea
        id="resume-text"
        value={resumeText}
        onChange={(event) => setResumeText(event.target.value)}
        rows={10}
        required
      />

      <label htmlFor="resume-file">
        Or upload a resume file (.txt, .md, .pdf, .docx)
      </label>
      <input
        type="file"
        id="resume-file"
        accept=".txt,.md,.pdf,.docx"
        onChange={handleFileChange}
        disabled={isReadingFile}
      />
      {fileError && <p role="alert">{fileError}</p>}

      <label htmlFor="job-description">Job description (optional)</label>
      <textarea
        id="job-description"
        value={jobDescription}
        onChange={(event) => setJobDescription(event.target.value)}
        rows={6}
      />

      <button type="submit" disabled={status === 'loading' || resumeText.trim() === ''}>
        {status === 'loading' ? 'Analyzing…' : 'Get feedback'}
      </button>

      {status === 'error' && (
        <p role="alert">Something went wrong. Please try again.</p>
      )}

      {feedback && (
        <section aria-label="Resume feedback">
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
    <div>
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
