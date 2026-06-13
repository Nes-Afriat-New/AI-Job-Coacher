export interface ResumeFeedbackResponse {
  typos: string[]
  suggestions: string[]
  alignment_notes: string[]
}

export type QuestionCount = 10 | 20 | 30

export interface TechnicalQuestion {
  question: string
  answer: string
}

export interface PersonalQuestion {
  question: string
  tip: string
}

export interface TechnicalQuestionsResponse {
  questions: TechnicalQuestion[]
}

export interface PersonalQuestionsResponse {
  questions: PersonalQuestion[]
}

export interface JobScrapeResponse {
  text: string
}
