import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { extractResumeText } from '../lib/extractResumeText'
import { ResumeJobInputs } from './ResumeJobInputs'

vi.mock('../lib/extractResumeText', () => ({
  extractResumeText: vi.fn(),
}))

function Wrapper() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  return (
    <ResumeJobInputs
      resumeText={resumeText}
      onResumeTextChange={setResumeText}
      jobDescription={jobDescription}
      onJobDescriptionChange={setJobDescription}
    />
  )
}

describe('ResumeJobInputs', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(extractResumeText).mockReset()
  })

  it('updates resume text and job description as the user types', () => {
    render(<Wrapper />)

    fireEvent.change(screen.getByLabelText(/^resume$/i), {
      target: { value: 'John Doe' },
    })
    expect(screen.getByLabelText(/^resume$/i)).toHaveValue('John Doe')

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })
    expect(screen.getByLabelText(/job description/i)).toHaveValue(
      'Looking for a backend engineer',
    )
  })

  it('loads resume text from an uploaded file', async () => {
    vi.mocked(extractResumeText).mockResolvedValue('Extracted resume text')

    render(<Wrapper />)

    const file = new File(['dummy'], 'resume.pdf', { type: 'application/pdf' })
    fireEvent.change(screen.getByLabelText(/upload a resume file/i), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByLabelText(/^resume$/i)).toHaveValue(
        'Extracted resume text',
      )
    })

    expect(extractResumeText).toHaveBeenCalledWith(file)
  })

  it('shows an error message when the file cannot be read', async () => {
    vi.mocked(extractResumeText).mockRejectedValue(new Error('boom'))

    render(<Wrapper />)

    const file = new File(['dummy'], 'resume.xyz')
    fireEvent.change(screen.getByLabelText(/upload a resume file/i), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('fetches a job description from a URL and fills the textarea', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ text: 'Senior Go Engineer requirements...' }),
    })

    render(<Wrapper />)

    fireEvent.change(screen.getByLabelText(/job posting url/i), {
      target: { value: 'https://example.com/jobs/123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /fetch job description/i }))

    await waitFor(() => {
      expect(screen.getByLabelText(/job description/i)).toHaveValue(
        'Senior Go Engineer requirements...',
      )
    })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/scrape/job-description',
      expect.objectContaining({ method: 'POST' }),
    )
    const [, options] = fetchMock.mock.calls[0]
    const body = JSON.parse(options.body as string)
    expect(body).toEqual({ url: 'https://example.com/jobs/123', force_refresh: false })
  })

  it('shows a progress bar and stop button while fetching a job description, and can be stopped', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockImplementation((_url: string, options: RequestInit) => {
      return new Promise((_resolve, reject) => {
        options.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    })

    render(<Wrapper />)

    fireEvent.change(screen.getByLabelText(/job posting url/i), {
      target: { value: 'https://example.com/jobs/123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /fetch job description/i }))

    expect(await screen.findByRole('progressbar')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /stop/i }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /fetch job description/i }),
      ).toBeEnabled()
    })
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error message when the job description fetch fails', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({}),
    })

    render(<Wrapper />)

    fireEvent.change(screen.getByLabelText(/job posting url/i), {
      target: { value: 'https://example.com/jobs/123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /fetch job description/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })
})
