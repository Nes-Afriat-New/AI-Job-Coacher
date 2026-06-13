import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the app title', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /interview & resume coacher/i }),
    ).toBeInTheDocument()
  })

  it('shows the resume feedback form by default', () => {
    render(<App />)
    expect(screen.getByLabelText(/^resume$/i)).toBeInTheDocument()
  })

  it('switches to the mock interview page', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /mock interview/i }))

    expect(
      screen.getByRole('region', { name: /technical questions/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: /personal questions/i }),
    ).toBeInTheDocument()
  })
})
