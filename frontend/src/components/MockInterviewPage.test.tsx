import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { extractResumeText } from '../lib/extractResumeText'
import { MockInterviewPage } from './MockInterviewPage'

vi.mock('../lib/extractResumeText', () => ({
  extractResumeText: vi.fn(),
}))

describe('MockInterviewPage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(extractResumeText).mockReset()
  })

  it('disables generate buttons until a job description is entered', () => {
    render(<MockInterviewPage />)

    const technical = screen.getByRole('region', { name: /technical questions/i })
    const personal = screen.getByRole('region', { name: /personal questions/i })

    expect(within(technical).getByRole('button', { name: /generate/i })).toBeDisabled()
    expect(within(personal).getByRole('button', { name: /generate/i })).toBeDisabled()

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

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

    render(<MockInterviewPage />)

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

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

    render(<MockInterviewPage />)

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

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

    render(<MockInterviewPage />)

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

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

    render(<MockInterviewPage />)

    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

    const technical = screen.getByRole('region', { name: /technical questions/i })
    fireEvent.click(within(technical).getByRole('button', { name: /generate/i }))

    await waitFor(() => {
      expect(within(technical).getByRole('alert')).toBeInTheDocument()
    })
  })

  it('loads resume text from an uploaded file', async () => {
    vi.mocked(extractResumeText).mockResolvedValue('Extracted resume text')

    render(<MockInterviewPage />)

    const file = new File(['dummy'], 'resume.pdf', { type: 'application/pdf' })
    fireEvent.change(screen.getByLabelText(/upload a resume file/i), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByLabelText(/^resume$/i)).toHaveValue('Extracted resume text')
    })

    expect(extractResumeText).toHaveBeenCalledWith(file)
  })

  it('shows an error message when the file cannot be read', async () => {
    vi.mocked(extractResumeText).mockRejectedValue(new Error('boom'))

    render(<MockInterviewPage />)

    const file = new File(['dummy'], 'resume.xyz')
    fireEvent.change(screen.getByLabelText(/upload a resume file/i), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })
})
