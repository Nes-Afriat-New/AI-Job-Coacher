import { useState } from 'react'
import { MockInterviewPage } from './components/MockInterviewPage'
import { ResumeFeedbackForm } from './components/ResumeFeedbackForm'

type Tab = 'resume' | 'interview'

function App() {
  const [tab, setTab] = useState<Tab>('resume')

  return (
    <main>
      <h1>Interview &amp; Resume Coacher</h1>

      <nav>
        <button
          type="button"
          aria-pressed={tab === 'resume'}
          onClick={() => setTab('resume')}
        >
          Resume feedback
        </button>
        <button
          type="button"
          aria-pressed={tab === 'interview'}
          onClick={() => setTab('interview')}
        >
          Mock interview
        </button>
      </nav>

      {tab === 'resume' ? (
        <>
          <p>
            Paste your resume and a job description to get instant feedback on
            typos, clarity, and how well you match the role.
          </p>
          <ResumeFeedbackForm />
        </>
      ) : (
        <>
          <p>
            Generate technical and personal interview questions tailored to
            your resume and a job description.
          </p>
          <MockInterviewPage />
        </>
      )}
    </main>
  )
}

export default App
