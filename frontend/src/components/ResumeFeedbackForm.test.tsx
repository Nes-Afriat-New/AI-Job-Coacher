import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { extractResumeText } from '../lib/extractResumeText'
import { ResumeFeedbackForm } from './ResumeFeedbackForm'

vi.mock('../lib/extractResumeText', () => ({
  extractResumeText: vi.fn(),
}))

describe('ResumeFeedbackForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(extractResumeText).mockReset()
  })

  it('disables the submit button until resume text is entered', () => {
    render(<ResumeFeedbackForm />)

    expect(screen.getByRole('button', { name: /get feedback/i })).toBeDisabled()

    fireEvent.change(screen.getByLabelText(/^resume$/i), {
      target: { value: 'John Doe' },
    })

    expect(screen.getByRole('button', { name: /get feedback/i })).toBeEnabled()
  })

  it('submits resume text and job description and displays feedback', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        typos: ["'Sofware' should be 'Software'"],
        suggestions: ['Add a summary section'],
        alignment_notes: ['Missing Kubernetes experience'],
      }),
    })

    render(<ResumeFeedbackForm />)

    fireEvent.change(screen.getByLabelText(/^resume$/i), {
      target: { value: 'John Doe, Sofware Engineer' },
    })
    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })
    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    await waitFor(() => {
      expect(
        screen.getByText("'Sofware' should be 'Software'"),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Add a summary section')).toBeInTheDocument()
    expect(screen.getByText('Missing Kubernetes experience')).toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/resume/feedback',
      expect.objectContaining({ method: 'POST' }),
    )

    const [, options] = fetchMock.mock.calls[0]
    const body = JSON.parse(options.body as string)
    expect(body).toEqual({
      resume_text: 'John Doe, Sofware Engineer',
      job_description: 'Looking for a backend engineer',
    })
  })

  it('shows an error message when the request fails', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    })

    render(<ResumeFeedbackForm />)

    fireEvent.change(screen.getByLabelText(/^resume$/i), {
      target: { value: 'John Doe' },
    })
    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('loads resume text from an uploaded file', async () => {
    vi.mocked(extractResumeText).mockResolvedValue('Extracted resume text')

    render(<ResumeFeedbackForm />)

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

    render(<ResumeFeedbackForm />)

    const file = new File(['dummy'], 'resume.xyz')
    fireEvent.change(screen.getByLabelText(/upload a resume file/i), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })
})
