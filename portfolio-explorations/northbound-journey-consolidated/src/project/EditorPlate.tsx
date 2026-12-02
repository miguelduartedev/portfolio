import { useScreenshotLightbox } from './ScreenshotLightbox'

const screenshot = {
  src: import.meta.env.BASE_URL + 'fjord/nordic-regions.webp',
  width: 3024,
  height: 1654,
  alt: 'Dark-mode MapSculpt editor with a Nordic regional choropleth, map legend, editing tools and colour palette',
}

export default function EditorPlate() {
  const { open, lightbox } = useScreenshotLightbox()

  return (
    <div className="editor-plate">
      <div className="editor-heading">
        <h3>Nordic Regions.</h3>
        <p>MapSculpt · Choropleth map maker</p>
      </div>
      <button
        className="editor-image"
        type="button"
        aria-haspopup="dialog"
        aria-label="Enlarge screenshot"
        onClick={(event) => open(event.currentTarget, {
          ...screenshot,
          label: 'Nordic Regions editor screenshot',
        })}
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
      {lightbox}
    </div>
  )
}
