import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  fetchPersonalQuestions,
  fetchTechnicalQuestions,
} from '../api/interviewQuestions'
import type { PersonalQuestion, QuestionCount, TechnicalQuestion } from '../types'

type Status = 'idle' | 'loading' | 'error'

export function MockInterviewPage() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  return (
    <div>
      <label htmlFor="interview-resume">Resume</label>
      <textarea
        id="interview-resume"
        value={resumeText}
        onChange={(event) => setResumeText(event.target.value)}
        rows={8}
      />

      <label htmlFor="interview-job-description">Job description</label>
      <textarea
        id="interview-job-description"
        value={jobDescription}
        onChange={(event) => setJobDescription(event.target.value)}
        rows={6}
        required
      />

      <QuestionGeneratorSection<TechnicalQuestion>
        idPrefix="technical"
        title="Technical questions"
        resumeText={resumeText}
        jobDescription={jobDescription}
        fetchQuestions={fetchTechnicalQuestions}
        renderQuestion={(item) => (
          <>
            <p>
              <strong>Q:</strong> {item.question}
            </p>
            <p>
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
            <p>
              <strong>Q:</strong> {item.question}
            </p>
            <p>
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
    <section aria-label={title}>
      <h2>{title}</h2>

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

      <button
        type="button"
        onClick={generate}
        disabled={status === 'loading' || jobDescription.trim() === ''}
      >
        {status === 'loading' ? 'Generating…' : questions ? 'Regenerate' : 'Generate'}
      </button>

      {status === 'error' && <p role="alert">Something went wrong. Please try again.</p>}

      {questions && (
        <ol>
          {questions.map((item, index) => (
            <li key={index}>{renderQuestion(item)}</li>
          ))}
        </ol>
      )}
    </section>
  )
}
