import { useLayoutEffect, useRef, type ReactNode } from 'react'
import './phone-exhibits.css'

export function ProjectWindow({
  name,
  children,
}: {
  name: 'fjord' | 'vokri' | 'swimcity' | 'contact'
  children: ReactNode
}) {
  const content = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() =>
      window.dispatchEvent(new Event('projectlayout')),
    )
    observer.observe(content.current!)
    observer.observe(content.current!.parentElement!)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      className={name + '-window'}
      onFocusCapture={(event) => {
        const pane = event.currentTarget
        // Focus events from React portals bubble through this handler.
        if (
          !pane.contains(event.target) ||
          event.target.matches('h2[tabindex="-1"]') ||
          document.documentElement.hasAttribute('data-screenshot-lightbox-open') ||
          !event.target.matches(':focus-visible')
        )
          return
        const bounds = pane.getBoundingClientRect()
        const target = event.target.getBoundingClientRect()
        const delta =
          target.top < bounds.top
            ? target.top - bounds.top - 5
            : target.bottom > bounds.bottom
              ? target.bottom - bounds.bottom + 5
              : 0
        if (!delta) return
        const style = getComputedStyle(pane)
        const start = Number(
          style.getPropertyValue('--' + name + '-reading-start'),
        )
        const current = parseFloat(
          style.getPropertyValue('--' + name + '-reading'),
        )
        const maximum = content.current!.offsetHeight - pane.clientHeight
        window.scrollTo({
          top: start + Math.max(0, Math.min(maximum, current + delta)),
          behavior: 'instant',
        })
      }}
    >
      <div className={name + '-layout'} ref={content}>
        {children}
      </div>
    </div>
  )
}
