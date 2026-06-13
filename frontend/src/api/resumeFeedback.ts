import type { ResumeFeedbackResponse } from '../types'

export interface ResumeFeedbackOptions {
  forceRefresh?: boolean
  signal?: AbortSignal
}

export async function fetchResumeFeedback(
  resumeText: string,
  jobDescription: string,
  options: ResumeFeedbackOptions = {},
): Promise<ResumeFeedbackResponse> {
  const response = await fetch('/api/resume/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resume_text: resumeText,
      job_description: jobDescription,
      force_refresh: options.forceRefresh ?? false,
    }),
    signal: options.signal,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<ResumeFeedbackResponse>
}
