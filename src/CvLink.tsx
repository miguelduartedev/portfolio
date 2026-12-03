const cv = 'https://flowcv.com/resume/ufj2gfikvl'

export default function CvLink({ label = 'CV', className }: { label?: string; className?: string }) {
  return (
    <a
      className={className ? 'cv-link ' + className : 'cv-link'}
      href={cv}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label + ' (opens in a new tab)'}
    >
      {label}
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M7.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-4" />
        <path d="M9.5 2.5h4v4m0-4-6 6" />
      </svg>
    </a>
  )
}
