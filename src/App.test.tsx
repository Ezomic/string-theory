import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'

function renderAt(path: string): string {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App routes', () => {
  it('shows a not-found page for an unknown URL', () => {
    expect(renderAt('/no-such-page')).toContain('Page not found')
  })

  it('does not show the not-found page for a known URL', () => {
    vi.stubGlobal('window', { location: { search: '' } })
    expect(renderAt('/tools')).not.toContain('Page not found')
    vi.unstubAllGlobals()
  })
})

describe('ErrorBoundary', () => {
  it('shows the fallback after an error and clears it on the next navigation', () => {
    const failed = { failed: true, resetKey: 'a', ...ErrorBoundary.getDerivedStateFromError() }

    expect(ErrorBoundary.getDerivedStateFromProps({ resetKey: 'a', children: null }, failed)).toBeNull()
    expect(ErrorBoundary.getDerivedStateFromProps({ resetKey: 'b', children: null }, failed)).toEqual({
      failed: false,
      resetKey: 'b',
    })
  })
})
