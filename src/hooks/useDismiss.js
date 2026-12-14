import { useEffect } from 'react'

/**
 * Closes popovers/dropdowns on outside pointer-down and on Escape.
 * The handler is kept in a ref-like effect so callers can pass inline closures.
 */
export function useDismiss(ref, onDismiss, active = true) {
  useEffect(() => {
    if (!active) return undefined

    const handlePointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onDismiss()
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') onDismiss()
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, onDismiss, active])
}
