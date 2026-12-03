import { defineConfig } from 'vite'
import { siteMetadata } from './site-metadata'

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
    plugins: [siteMetadata({
      indexable: release,
      previewUrl: new URL(base, previewOrigin),
    })],
  }
})
