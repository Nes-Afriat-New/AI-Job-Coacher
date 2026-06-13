interface WelcomePageProps {
  onGetStarted: () => void
}

export function WelcomePage({ onGetStarted }: WelcomePageProps) {
  return (
    <section className="card welcome-page">
      <img src="/favicon.svg" alt="" />
      <h2>Welcome to AI Job Coacher</h2>
      <p>
        Get instant feedback on your resume and practice mock interview
        questions tailored to a job description &mdash; powered by AI.
      </p>
      <ul className="welcome-features">
        <li>Resume feedback</li>
        <li>Tailored interview questions</li>
        <li>Job description scraping</li>
      </ul>
      <button type="button" onClick={onGetStarted}>
        Let&apos;s go
      </button>
    </section>
  )
}
