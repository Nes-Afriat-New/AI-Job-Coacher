import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResumeFeedbackForm } from './ResumeFeedbackForm'

describe('ResumeFeedbackForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('disables the submit button until resume text is entered', () => {
    const { rerender } = render(<ResumeFeedbackForm resumeText="" jobDescription="" />)

    expect(screen.getByRole('button', { name: /get feedback/i })).toBeDisabled()

    rerender(<ResumeFeedbackForm resumeText="John Doe" jobDescription="" />)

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

    render(
      <ResumeFeedbackForm
        resumeText="John Doe, Sofware Engineer"
        jobDescription="Looking for a backend engineer"
      />,
    )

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
      force_refresh: false,
    })
  })

  it('shows an error message when the request fails', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    })

    render(<ResumeFeedbackForm resumeText="John Doe" jobDescription="" />)

    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('shows a progress bar and stop button while loading, and can be stopped', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockImplementation((_url: string, options: RequestInit) => {
      return new Promise((_resolve, reject) => {
        options.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    })

    render(<ResumeFeedbackForm resumeText="John Doe" jobDescription="" />)

    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    expect(await screen.findByRole('progressbar')).toBeInTheDocument()
    const stopButton = screen.getByRole('button', { name: /stop/i })

    fireEvent.click(stopButton)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /get feedback/i })).toBeEnabled()
    })
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sends force_refresh on a repeat submission', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ typos: [], suggestions: [], alignment_notes: [] }),
    })

    render(<ResumeFeedbackForm resumeText="John Doe" jobDescription="" />)

    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

    fireEvent.click(screen.getByRole('button', { name: /get feedback/i }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

    const [, options] = fetchMock.mock.calls[1]
    const body = JSON.parse(options.body as string)
    expect(body.force_refresh).toBe(true)
  })
})
