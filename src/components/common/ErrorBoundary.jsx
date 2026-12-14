import { Component } from 'react'
import { RefreshCw, TriangleAlert } from 'lucide-react'

/**
 * Last-resort render boundary. Data errors are handled per-surface; this only
 * catches programming faults so a single component cannot blank the app.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Surface the fault for local debugging without crashing the shell.
    console.error('[WeatherSense] render error', error, info)
  }

  handleReload = () => {
    this.setState({ error: null })
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
        <div className="card w-full max-w-md p-6 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-danger-soft text-danger">
            <TriangleAlert size={20} />
          </span>
          <h1 className="mt-4 text-[17px] font-semibold text-ink">Something broke on this screen</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
            The dashboard shell is still healthy. Reload to recover — if the fault repeats, check the browser console
            for the component stack.
          </p>
          <button type="button" onClick={this.handleReload} className="btn btn-accent mt-4 h-9 text-[12.5px]">
            <RefreshCw size={13} />
            Reload dashboard
          </button>
        </div>
      </div>
    )
  }
}
