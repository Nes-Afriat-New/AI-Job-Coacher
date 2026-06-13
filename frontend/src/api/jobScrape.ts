import type { JobScrapeResponse } from '../types'

export interface JobScrapeOptions {
  forceRefresh?: boolean
  signal?: AbortSignal
}

export async function fetchJobDescriptionFromUrl(
  url: string,
  options: JobScrapeOptions = {},
): Promise<JobScrapeResponse> {
  const response = await fetch('/api/scrape/job-description', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      force_refresh: options.forceRefresh ?? false,
    }),
    signal: options.signal,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<JobScrapeResponse>
}
