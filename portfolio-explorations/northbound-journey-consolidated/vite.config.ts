import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { siteMetadata } from './site-metadata'

const directory = fileURLToPath(new URL('./public/', import.meta.url))
const assetSizes = Object.fromEntries(readdirSync(directory, { recursive: true, encoding: 'utf8' })
  .filter(path => /\.(webp|png|woff2)$/.test(path))
  .map(path => [path, statSync(join(directory, path)).size]))

export default defineConfig(({ command, isPreview, mode }) => {
  const vercelEnvironment = process.env.VERCEL_TARGET_ENV ?? process.env.VERCEL_ENV
  const release = mode === 'release'
  if (release && vercelEnvironment && vercelEnvironment !== 'production') {
    throw new Error('The indexable release build requires the Vercel production environment.')
  }

  const base = release ? '/' : '/journey-consolidated/'
  const deploymentHost = process.env.VERCEL_URL
  const localPort = command === 'serve' && !isPreview ? 4352 : 4353
  const previewOrigin = vercelEnvironment === 'preview' && deploymentHost
    ? `https://${deploymentHost}`
    : `http://127.0.0.1:${localPort}`

  return {
    base,
    define: { __JOURNEY_ASSET_SIZES__: JSON.stringify(assetSizes) },
    plugins: [siteMetadata({
      indexable: release,
      previewUrl: new URL(base, previewOrigin),
    })],
  }
})
