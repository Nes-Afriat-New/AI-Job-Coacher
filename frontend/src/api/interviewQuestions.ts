import type {
  PersonalQuestionsResponse,
  QuestionCount,
  TechnicalQuestionsResponse,
} from '../types'

export interface InterviewQuestionsOptions {
  forceRefresh?: boolean
  signal?: AbortSignal
}

async function postInterviewQuestions<T>(
  path: string,
  resumeText: string,
  jobDescription: string,
  count: QuestionCount,
  options: InterviewQuestionsOptions = {},
): Promise<T> {
  const response = await fetch(`/api/interview/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resume_text: resumeText,
      job_description: jobDescription,
      count,
      force_refresh: options.forceRefresh ?? false,
    }),
    signal: options.signal,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
}

export function fetchTechnicalQuestions(
  resumeText: string,
  jobDescription: string,
  count: QuestionCount,
  options?: InterviewQuestionsOptions,
): Promise<TechnicalQuestionsResponse> {
  return postInterviewQuestions<TechnicalQuestionsResponse>(
    'technical-questions',
    resumeText,
    jobDescription,
    count,
    options,
  )
}

export function fetchPersonalQuestions(
  resumeText: string,
  jobDescription: string,
  count: QuestionCount,
  options?: InterviewQuestionsOptions,
): Promise<PersonalQuestionsResponse> {
  return postInterviewQuestions<PersonalQuestionsResponse>(
    'personal-questions',
    resumeText,
    jobDescription,
    count,
    options,
  )
}
