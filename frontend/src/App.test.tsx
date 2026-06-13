import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the app title', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /ai job coacher/i, level: 1 }),
    ).toBeInTheDocument()
  })

  it('shows a welcome page with a Let\'s go button before the main app', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /welcome to ai job coacher/i }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText(/^resume$/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))

    expect(
      screen.queryByRole('heading', { name: /welcome to ai job coacher/i }),
    ).not.toBeInTheDocument()
  })

  it('shows the resume feedback form by default after getting started', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))

    expect(screen.getByLabelText(/^resume$/i)).toBeInTheDocument()
  })

  it('switches to the mock interview page', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))
    fireEvent.click(screen.getByRole('button', { name: /mock interview/i }))

    expect(
      screen.getByRole('region', { name: /technical questions/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: /personal questions/i }),
    ).toBeInTheDocument()
  })

  it('keeps the resume and job description when switching tabs', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))

    fireEvent.change(screen.getByLabelText(/^resume$/i), {
      target: { value: 'John Doe' },
    })
    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: 'Looking for a backend engineer' },
    })

    fireEvent.click(screen.getByRole('button', { name: /mock interview/i }))

    expect(screen.getByLabelText(/^resume$/i)).toHaveValue('John Doe')
    expect(screen.getByLabelText(/job description/i)).toHaveValue(
      'Looking for a backend engineer',
    )

    fireEvent.click(screen.getByRole('button', { name: /resume feedback/i }))

    expect(screen.getByLabelText(/^resume$/i)).toHaveValue('John Doe')
    expect(screen.getByLabelText(/job description/i)).toHaveValue(
      'Looking for a backend engineer',
    )
  })
})
