interface ProgressBarProps {
  label: string
}

export function ProgressBar({ label }: ProgressBarProps) {
  return (
    <div className="progress-bar" role="progressbar" aria-label={label} aria-busy="true">
      <div className="progress-bar-fill" />
    </div>
  )
}
