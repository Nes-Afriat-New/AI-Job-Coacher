import { ResumeFeedbackForm } from './components/ResumeFeedbackForm'

function App() {
  return (
    <main>
      <h1>Interview &amp; Resume Coacher</h1>
      <p>
        Paste your resume and a job description to get instant feedback on
        typos, clarity, and how well you match the role.
      </p>
      <ResumeFeedbackForm />
      <p>
        <em>Mock interview practice is coming soon.</em>
      </p>
    </main>
  )
}

export default App
