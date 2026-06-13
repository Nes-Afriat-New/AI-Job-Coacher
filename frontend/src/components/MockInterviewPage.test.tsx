import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MockInterviewPage } from './MockInterviewPage'

describe('MockInterviewPage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('disables generate buttons until a job description is provided', () => {
    const { rerender } = render(
      <MockInterviewPage resumeText="" jobDescription="" />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    const personal = screen.getByRole('region', { name: /personal questions/i })

    expect(within(technical).getByRole('button', { name: /generate/i })).toBeDisabled()
    expect(within(personal).getByRole('button', { name: /generate/i })).toBeDisabled()

    rerender(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    expect(within(technical).getByRole('button', { name: /generate/i })).toBeEnabled()
    expect(within(personal).getByRole('button', { name: /generate/i })).toBeEnabled()
  })

  it('generates technical questions and allows regenerating', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        questions: [{ question: 'What is a goroutine?', answer: 'A lightweight thread.' }],
      }),
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    await waitFor(() => {
      expect(within(technical).getByText('What is a goroutine?')).toBeInTheDocument()
    })
    expect(within(technical).getByText('A lightweight thread.')).toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/interview/technical-questions',
      expect.objectContaining({ method: 'POST' }),
    )
    const [, options] = fetchMock.mock.calls[0]
    const body = JSON.parse(options.body as string)
    expect(body).toEqual({
      resume_text: '',
      job_description: 'Looking for a backend engineer',
      count: 10,
      force_refresh: false,
    })

    expect(
      within(technical).getByRole('button', { name: /regenerate/i }),
    ).toBeInTheDocument()
  })

  it('generates personal questions with tips', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        questions: [
          { question: 'Tell me about a challenge you faced.', tip: 'Use the STAR method.' },
        ],
      }),
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const personal = screen.getByRole('region', { name: /personal questions/i })
    fireEvent.click(within(personal).getByRole('button', { name: /generate/i }))

    await waitFor(() => {
      expect(
        within(personal).getByText('Tell me about a challenge you faced.'),
      ).toBeInTheDocument()
    })
    expect(within(personal).getByText('Use the STAR method.')).toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/interview/personal-questions',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('sends the selected question count', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ questions: [] }),
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.change(within(technical).getByLabelText(/number of questions/i), {
      target: { value: '30' },
    })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled()
    })

    const [, options] = fetchMock.mock.calls[0]
    const body = JSON.parse(options.body as string)
    expect(body.count).toBe(30)
  })

  it('shows an error message when the request fails', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    await waitFor(() => {
      expect(within(technical).getByRole('alert')).toBeInTheDocument()
    })
  })

  it('shows a progress bar and stop button while generating, and can be stopped', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockImplementation((_url: string, options: RequestInit) => {
      return new Promise((_resolve, reject) => {
        options.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    expect(await within(technical).findByRole('progressbar')).toBeInTheDocument()
    const stopButton = within(technical).getByRole('button', { name: /stop/i })

    fireEvent.click(stopButton)

    await waitFor(() => {
      expect(within(technical).getByRole('button', { name: /generate/i })).toBeEnabled()
    })
    expect(within(technical).queryByRole('progressbar')).not.toBeInTheDocument()
    expect(within(technical).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sends force_refresh when regenerating', async () => {
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ questions: [{ question: 'Q', answer: 'A' }] }),
    })

    render(
      <MockInterviewPage
        resumeText=""
        jobDescription="Looking for a backend engineer"
      />,
    )

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    await waitFor(() =>
      expect(within(technical).getByRole('button', { name: /regenerate/i })).toBeInTheDocument(),
    )

    fireEvent.click(within(technical).getByRole('button', { name: /regenerate/i }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

    const [, options] = fetchMock.mock.calls[1]
    const body = JSON.parse(options.body as string)
    expect(body.force_refresh).toBe(true)
  })
})
