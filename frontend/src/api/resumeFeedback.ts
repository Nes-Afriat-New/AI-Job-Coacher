import type { ResumeFeedbackResponse } from '../types'

export async function fetchResumeFeedback(
  resumeText: string,
  jobDescription: string,
): Promise<ResumeFeedbackResponse> {
  const response = await fetch('/api/resume/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resume_text: resumeText,
      job_description: jobDescription,
    }),
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<ResumeFeedbackResponse>
}
