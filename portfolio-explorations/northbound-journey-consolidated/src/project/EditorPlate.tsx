import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const screenshot = {
  src: import.meta.env.BASE_URL + 'fjord/nordic-regions.webp',
  width: 3024,
  height: 1654,
  alt: 'Dark-mode MapSculpt editor with a Nordic regional choropleth, map legend, editing tools and colour palette',
}
const scrollLock = 'data-editor-lightbox-open'
const timing = { duration: 200, easing: 'ease', fill: 'both' } as const

export default function EditorPlate() {
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const scrollPosition = useRef<{ top: number; left: number } | null>(null)
  const backdropPressed = useRef(false)

  useEffect(
    () => () => {
      if (scrollPosition.current)
        document.documentElement.removeAttribute(scrollLock)
    },
    [],
  )

  function motionAllowed() {
    return (
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !trigger.current?.closest('.stage[data-still="true"]')
    )
  }

  function open() {
    const modal = dialog.current
    if (!modal || modal.open) return
    scrollPosition.current = { top: window.scrollY, left: window.scrollX }
    backdropPressed.current = false
    document.documentElement.setAttribute(scrollLock, '')
    modal.showModal()
    if (motionAllowed()) {
      modal.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      image.current?.animate([{ scale: 0.98 }, { scale: 1 }], timing)
    }
  }

  async function close() {
    const modal = dialog.current
    const picture = image.current
    if (!modal?.open || !picture || modal.hasAttribute('data-closing')) return
    modal.setAttribute('data-closing', '')
    if (motionAllowed()) {
      const opacity = getComputedStyle(modal).opacity
      const scale = getComputedStyle(picture).scale
      modal
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.cancel())
      const fade = modal.animate([{ opacity }, { opacity: 0 }], timing)
      picture.animate([{ scale }, { scale: 0.98 }], timing)
      await fade.finished.catch(() => {})
    }
    modal.close()
    modal
      .getAnimations({ subtree: true })
      .forEach((animation) => animation.cancel())
    modal.removeAttribute('data-closing')
    document.documentElement.removeAttribute(scrollLock)
    trigger.current?.focus({ preventScroll: true })
    const saved = scrollPosition.current
    scrollPosition.current = null
    if (
      saved &&
      (window.scrollY !== saved.top || window.scrollX !== saved.left)
    ) {
      window.scrollTo({ ...saved, behavior: 'instant' })
    }
  }

  return (
    <div className="editor-plate">
      <div className="editor-heading">
        <h3>Nordic Regions.</h3>
        <p>MapSculpt · Choropleth map maker</p>
      </div>
      <button
        className="editor-image"
        type="button"
        ref={trigger}
        aria-haspopup="dialog"
        aria-label="Enlarge screenshot"
        onClick={open}
      >
        <img {...screenshot} />
      </button>
      <p className="print-source editor-links">
        <a
          href="https://mapsculpt.net/nordic-regions"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open map editor
        </a>
        <span aria-hidden="true">Select image to enlarge</span>
      </p>
      {createPortal(
        <dialog
          className="editor-lightbox"
          ref={dialog}
          aria-label="Nordic Regions editor screenshot"
          onCancel={(event) => {
            event.preventDefault()
            void close()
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
          <img ref={image} {...screenshot} />
          <button
            type="button"
            autoFocus
            aria-label="Close screenshot lightbox"
            onClick={close}
          >
            ×
          </button>
        </dialog>,
        document.body,
      )}
    </div>
  )
}
