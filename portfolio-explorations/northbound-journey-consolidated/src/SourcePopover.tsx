import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './source-popover.css'

export const ccBy = 'https://creativecommons.org/licenses/by/4.0/'

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}

export default function SourcePopover({ label, className = '', children }: {
  label: string
  className?: string
  children: ReactNode
}) {
  const panelId = useId()
  const wrapper = useRef<HTMLSpanElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const pinned = useRef(false)
  const [open, setOpen] = useState(false)

  function dismiss() {
    pinned.current = false
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const listeners = new AbortController()
    const { signal } = listeners

    document.addEventListener('pointerdown', event => {
      if (!wrapper.current?.contains(event.target as Node)) dismiss()
    }, { signal })
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      if (panel.current?.contains(document.activeElement)) {
        trigger.current?.focus({ preventScroll: true })
      }
      dismiss()
    }, { signal })
    return () => listeners.abort()
  }, [open])

  return (
    <span
      className={'source-popover ' + className}
      ref={wrapper}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') setOpen(true)
      }}
      onPointerLeave={() => {
        if (!pinned.current && !wrapper.current?.querySelector(':focus-visible')) dismiss()
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss()
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true)
        }}
        onClick={() => {
          if (pinned.current) dismiss()
          else {
            pinned.current = true
            setOpen(true)
          }
        }}
      >{label}</button>
      <span className="source-popover-panel" ref={panel} id={panelId} hidden={!open}>
        <span className="source-popover-note">{children}</span>
      </span>
    </span>
  )
}
