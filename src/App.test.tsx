import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { DatabaseBlockedError } from './lib/db/db'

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
    const failed = { failed: true, blocked: false, resetKey: 'a', ...ErrorBoundary.getDerivedStateFromError(new Error('boom')) }

    expect(ErrorBoundary.getDerivedStateFromProps({ resetKey: 'a', children: null }, failed)).toBeNull()
    expect(ErrorBoundary.getDerivedStateFromProps({ resetKey: 'b', children: null }, failed)).toEqual({
      failed: false,
      blocked: false,
      resetKey: 'b',
    })
  })

  it('tells the user to close other windows when the database upgrade is blocked', () => {
    expect(ErrorBoundary.getDerivedStateFromError(new DatabaseBlockedError())).toEqual({ failed: true, blocked: true })
    expect(ErrorBoundary.getDerivedStateFromError(new Error('boom'))).toEqual({ failed: true, blocked: false })

    const boundary = new ErrorBoundary({ resetKey: 'a', children: null })
    boundary.state = { failed: true, blocked: true, resetKey: 'a' }
    const html = renderToString(<MemoryRouter>{boundary.render()}</MemoryRouter>)
    expect(html).toContain('Close other String Theory windows')
  })
})
