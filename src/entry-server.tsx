import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import { appRoutes } from './routes'

const handler = createStaticHandler(appRoutes)

function pathToRequest(path: string): Request {
  const url = path === '/' ? 'http://ssr.local/' : `http://ssr.local${path}`
  return new Request(url)
}

/** Server-render full app HTML for a canonical in-app path (no trailing slash except `/`). */
export async function renderAppAtPath(path: string): Promise<string> {
  const context = await handler.query(pathToRequest(path))
  if (context instanceof Response) {
    throw new Error(`SSR route failed for ${path}: ${context.status}`)
  }
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} />
    </StrictMode>,
  )
}