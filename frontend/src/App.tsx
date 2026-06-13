import { useState } from 'react'
import { MockInterviewPage } from './components/MockInterviewPage'
import { ResumeFeedbackForm } from './components/ResumeFeedbackForm'
import { ResumeJobInputs } from './components/ResumeJobInputs'
import { WelcomePage } from './components/WelcomePage'

type Tab = 'resume' | 'interview'

function App() {
  const [tab, setTab] = useState<Tab>('resume')
  const [showWelcome, setShowWelcome] = useState(true)
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  if (showWelcome) {
    return (
      <main>
        <header className="app-header">
          <img src="/favicon.svg" alt="" />
          <h1>AI Job Coacher</h1>
        </header>
        <WelcomePage onGetStarted={() => setShowWelcome(false)} />
      </main>
    )
  }

  return (
    <main>
      <header className="app-header">
        <img src="/favicon.svg" alt="" />
        <h1>AI Job Coacher</h1>
      </header>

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
        <p>
          Paste your resume and a job description to get instant feedback on
          typos, clarity, and how well you match the role.
        </p>
      ) : (
        <p>
          Generate technical and personal interview questions tailored to
          your resume and a job description.
        </p>
      )}

      <ResumeJobInputs
        resumeText={resumeText}
        onResumeTextChange={setResumeText}
        jobDescription={jobDescription}
        onJobDescriptionChange={setJobDescription}
      />

      {tab === 'resume' ? (
        <ResumeFeedbackForm resumeText={resumeText} jobDescription={jobDescription} />
      ) : (
        <MockInterviewPage resumeText={resumeText} jobDescription={jobDescription} />
      )}

      <footer className="app-footer">
        <p>AI Job Coacher uses AI-generated content &mdash; always review suggestions before relying on them.</p>
      </footer>
    </main>
  )
}

export default App
