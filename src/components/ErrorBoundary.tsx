import { Component, type ReactNode } from 'react'
import { DatabaseBlockedError } from '../lib/db/db'
import { ProblemScreen } from './ProblemScreen'

interface ErrorBoundaryProps {
  resetKey: string
  children: ReactNode
}

interface ErrorBoundaryState {
  failed: boolean
  blocked: boolean
  resetKey: string
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { failed: false, blocked: false, resetKey: props.resetKey }
  }

  static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
    return { failed: true, blocked: error instanceof DatabaseBlockedError }
  }

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: ErrorBoundaryState): Partial<ErrorBoundaryState> | null {
    return props.resetKey === state.resetKey ? null : { failed: false, blocked: false, resetKey: props.resetKey }
  }

  render() {
    if (!this.state.failed) return this.props.children
    if (this.state.blocked) {
      return (
        <ProblemScreen
          icon="🪟"
          title="Close other String Theory windows"
          body="String Theory was updated, but another tab or window is still running the old version. Close it, then reload this one."
          showReload
        />
      )
    }
    return (
      <ProblemScreen
        icon="⚠️"
        title="Something went wrong"
        body="This screen could not load. Your progress is stored on this device; reloading usually fixes it."
        showReload
      />
    )
  }
}
