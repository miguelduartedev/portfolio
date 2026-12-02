import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './screenshot-lightbox.css'

type Screenshot = {
  src: string
  width: number
  height: number
  alt: string
  label: string
}

const scrollLock = 'data-screenshot-lightbox-open'
const timing = { duration: 200, easing: 'ease', fill: 'both' } as const

export function useScreenshotLightbox() {
  const [screenshot, setScreenshot] = useState<Screenshot | null>(null)
  const origin = useRef<{
    button: HTMLButtonElement
    top: number
    left: number
  } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const backdropPressed = useRef(false)

  function motionAllowed() {
    return (
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !origin.current?.button.closest('.stage[data-still="true"]')
    )
  }

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!screenshot || !modal) return
    document.documentElement.setAttribute(scrollLock, '')
    modal.showModal()
    closeButton.current?.focus({ preventScroll: true })
    if (motionAllowed()) {
      modal.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      image.current?.animate([{ scale: 0.98 }, { scale: 1 }], timing)
    }
    return () => {
      document.documentElement.removeAttribute(scrollLock)
    }
  }, [screenshot])

  function open(button: HTMLButtonElement, selected: Screenshot) {
    if (origin.current) return
    origin.current = { button, top: window.scrollY, left: window.scrollX }
    backdropPressed.current = false
    setScreenshot(selected)
  }

  async function close() {
    const modal = dialog.current
    const picture = image.current
    if (!modal?.open || !picture || modal.hasAttribute('data-closing')) return
    modal.setAttribute('data-closing', '')
    if (motionAllowed()) {
      const opacity = getComputedStyle(modal).opacity
      const scale = getComputedStyle(picture).scale
      modal.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
      const fade = modal.animate([{ opacity }, { opacity: 0 }], timing)
      picture.animate([{ scale }, { scale: 0.98 }], timing)
      await fade.finished.catch(() => {})
    }
    if (!modal.isConnected) return
    modal.close()
    modal.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
    const saved = origin.current
    origin.current = null
    saved?.button.focus({ preventScroll: true })
    document.documentElement.removeAttribute(scrollLock)
    if (saved && (window.scrollY !== saved.top || window.scrollX !== saved.left)) {
      window.scrollTo({ top: saved.top, left: saved.left, behavior: 'instant' })
    }
    setScreenshot(null)
  }

  const lightbox = screenshot && createPortal(
    <dialog
      className="screenshot-lightbox"
      ref={dialog}
      aria-label={screenshot.label}
      onCancel={(event) => {
        event.preventDefault()
        void close()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        closeButton.current?.focus({ preventScroll: true })
      }}
      onPointerDown={(event) => {
        backdropPressed.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (backdropPressed.current && event.target === event.currentTarget)
          void close()
        backdropPressed.current = false
      }}
    >
      <img
        ref={image}
        src={screenshot.src}
        alt={screenshot.alt}
        width={screenshot.width}
        height={screenshot.height}
      />
      <button
        ref={closeButton}
        type="button"
        aria-label="Close screenshot lightbox"
        onClick={close}
      >
        ×
      </button>
    </dialog>,
    document.body,
  )

  return { open, lightbox }
}
