import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { fetchJobDescriptionFromUrl } from '../api/jobScrape'
import { isAbortError } from '../lib/abortError'
import { ProgressBar } from './ProgressBar'

type Status = 'idle' | 'loading' | 'error'

interface ResumeJobInputsProps {
  resumeText: string
  onResumeTextChange: (value: string) => void
  jobDescription: string
  onJobDescriptionChange: (value: string) => void
}

export function ResumeJobInputs({
  resumeText,
  onResumeTextChange,
  jobDescription,
  onJobDescriptionChange,
}: ResumeJobInputsProps) {
  const [fileError, setFileError] = useState<string | null>(null)
  const [isReadingFile, setIsReadingFile] = useState(false)

  const [jobUrl, setJobUrl] = useState('')
  const [scrapeStatus, setScrapeStatus] = useState<Status>('idle')
  const scrapeAbortRef = useRef<AbortController | null>(null)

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
      onResumeTextChange(text)
    } catch {
      setFileError(
        'Could not read that file. Please use a .txt, .md, .pdf, or .docx file.',
      )
    } finally {
      setIsReadingFile(false)
    }
  }

  const handleFetchJobDescription = async () => {
    const controller = new AbortController()
    scrapeAbortRef.current = controller
    setScrapeStatus('loading')

    try {
      const result = await fetchJobDescriptionFromUrl(jobUrl, {
        signal: controller.signal,
      })
      onJobDescriptionChange(result.text)
      setScrapeStatus('idle')
    } catch (error) {
      if (isAbortError(error)) {
        setScrapeStatus('idle')
        return
      }
      setScrapeStatus('error')
    } finally {
      scrapeAbortRef.current = null
    }
  }

  const handleStopFetchJobDescription = () => {
    scrapeAbortRef.current?.abort()
  }

  return (
    <section className="card">
      <label htmlFor="resume-text">Resume</label>
      <textarea
        id="resume-text"
        value={resumeText}
        onChange={(event) => onResumeTextChange(event.target.value)}
        rows={10}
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
      {isReadingFile && <ProgressBar label="Reading resume file" />}
      {fileError && <p role="alert">{fileError}</p>}

      <label htmlFor="job-description">Job description</label>
      <textarea
        id="job-description"
        value={jobDescription}
        onChange={(event) => onJobDescriptionChange(event.target.value)}
        rows={6}
      />

      <label htmlFor="job-url">Or paste a job posting URL</label>
      <div className="field-row">
        <input
          type="url"
          id="job-url"
          value={jobUrl}
          onChange={(event) => setJobUrl(event.target.value)}
          placeholder="https://example.com/jobs/123"
        />
        <button
          type="button"
          onClick={handleFetchJobDescription}
          disabled={scrapeStatus === 'loading' || jobUrl.trim() === ''}
        >
          {scrapeStatus === 'loading' ? 'Fetching…' : 'Fetch job description'}
        </button>
        {scrapeStatus === 'loading' && (
          <button
            type="button"
            className="stop-button"
            onClick={handleStopFetchJobDescription}
          >
            Stop
          </button>
        )}
      </div>
      {scrapeStatus === 'loading' && <ProgressBar label="Fetching job description" />}
      {scrapeStatus === 'error' && (
        <p role="alert">
          Could not load that job posting. Check the URL and try again.
        </p>
      )}
    </section>
  )
}
