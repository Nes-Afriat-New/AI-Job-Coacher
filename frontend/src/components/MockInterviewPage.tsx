import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  fetchPersonalQuestions,
  fetchTechnicalQuestions,
} from '../api/interviewQuestions'
import { isAbortError } from '../lib/abortError'
import { ProgressBar } from './ProgressBar'
import type { PersonalQuestion, QuestionCount, TechnicalQuestion } from '../types'

type Status = 'idle' | 'loading' | 'error'

interface MockInterviewPageProps {
  resumeText: string
  jobDescription: string
}

export function MockInterviewPage({ resumeText, jobDescription }: MockInterviewPageProps) {
  return (
    <div className="mock-interview">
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
    options?: { forceRefresh?: boolean; signal?: AbortSignal },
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
  const abortControllerRef = useRef<AbortController | null>(null)

  const generate = async () => {
    const controller = new AbortController()
    abortControllerRef.current = controller
    setStatus('loading')

    try {
      const result = await fetchQuestions(resumeText, jobDescription, count, {
        forceRefresh: questions !== null,
        signal: controller.signal,
      })
      setQuestions(result.questions)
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

  const stop = () => {
    abortControllerRef.current?.abort()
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

        {status === 'loading' && (
          <button type="button" className="stop-button" onClick={stop}>
            Stop
          </button>
        )}
      </div>

      {status === 'loading' && (
        <>
          <ProgressBar label={`Generating ${title.toLowerCase()}`} />
          <p>
            Generating {count} questions can take a few minutes on the first
            run &mdash; later requests for the same inputs are instant.
          </p>
        </>
      )}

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
