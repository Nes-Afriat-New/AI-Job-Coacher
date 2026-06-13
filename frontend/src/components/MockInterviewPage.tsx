import { useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import {
  fetchPersonalQuestions,
  fetchTechnicalQuestions,
} from '../api/interviewQuestions'
import type { PersonalQuestion, QuestionCount, TechnicalQuestion } from '../types'

type Status = 'idle' | 'loading' | 'error'

export function MockInterviewPage() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [fileError, setFileError] = useState<string | null>(null)
  const [isReadingFile, setIsReadingFile] = useState(false)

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
    <div className="mock-interview">
      <section className="card">
        <h2>Your details</h2>

        <label htmlFor="interview-resume">Resume</label>
        <textarea
          id="interview-resume"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
          rows={8}
        />

        <label htmlFor="interview-resume-file">
          Or upload a resume file (.txt, .md, .pdf, .docx)
        </label>
        <input
          type="file"
          id="interview-resume-file"
          accept=".txt,.md,.pdf,.docx"
          onChange={handleFileChange}
          disabled={isReadingFile}
        />
        {fileError && <p role="alert">{fileError}</p>}

        <label htmlFor="interview-job-description">Job description</label>
        <textarea
          id="interview-job-description"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          rows={6}
          required
        />
      </section>

      <QuestionGeneratorSection<TechnicalQuestion>
        idPrefix="technical"
        title="Technical questions"
        resumeText={resumeText}
        jobDescription={jobDescription}
        fetchQuestions={fetchTechnicalQuestions}
        renderQuestion={(item) => (
          <>
            <p className="question-text">
              <strong>Q:</strong> {item.question}
            </p>
            <p className="answer-text">
              <strong>A:</strong> {item.answer}
            </p>
          </>
        )}
      />

      <QuestionGeneratorSection<PersonalQuestion>
        idPrefix="personal"
        title="Personal questions"
        resumeText={resumeText}
        jobDescription={jobDescription}
        fetchQuestions={fetchPersonalQuestions}
        renderQuestion={(item) => (
          <>
            <p className="question-text">
              <strong>Q:</strong> {item.question}
            </p>
            <p className="answer-text">
              <strong>Tip:</strong> {item.tip}
            </p>
          </>
        )}
      />
    </div>
  )
}

interface QuestionGeneratorSectionProps<T> {
  idPrefix: string
  title: string
  resumeText: string
  jobDescription: string
  fetchQuestions: (
    resumeText: string,
    jobDescription: string,
    count: QuestionCount,
  ) => Promise<{ questions: T[] }>
  renderQuestion: (item: T) => ReactNode
}

function QuestionGeneratorSection<T>({
  idPrefix,
  title,
  resumeText,
  jobDescription,
  fetchQuestions,
  renderQuestion,
}: QuestionGeneratorSectionProps<T>) {
  const [count, setCount] = useState<QuestionCount>(10)
  const [questions, setQuestions] = useState<T[] | null>(null)
  const [status, setStatus] = useState<Status>('idle')

  const generate = async () => {
    setStatus('loading')
    try {
      const result = await fetchQuestions(resumeText, jobDescription, count)
      setQuestions(result.questions)
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="card" aria-label={title}>
      <h2>{title}</h2>

      <div className="controls">
        <div className="field-inline">
          <label htmlFor={`${idPrefix}-count`}>Number of questions</label>
          <select
            id={`${idPrefix}-count`}
            value={count}
            onChange={(event) => setCount(Number(event.target.value) as QuestionCount)}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
          </select>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={status === 'loading' || jobDescription.trim() === ''}
        >
          {status === 'loading' ? 'Generating…' : questions ? 'Regenerate' : 'Generate'}
        </button>
      </div>

      {status === 'error' && <p role="alert">Something went wrong. Please try again.</p>}

      {questions && (
        <ol className="question-list">
          {questions.map((item, index) => (
            <li key={index} className="question-card">
              {renderQuestion(item)}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
