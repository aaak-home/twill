import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * React resets a form after its action. Radix then goes back to the default value from before the
 * action, not to the new one, and reports that as a change. Give the control `key`, so that it mounts again
 * with the current default, and drop the changes of a control that is no longer `isCurrent`.
 */
export function useFormReset(controlId: string, formId?: string) {
  const [resets, setResets] = useState(0)
  const latest = useRef(0)
  const hadFocus = useRef(false)

  useEffect(() => {
    function handleReset(event: Event) {
      const control = document.getElementById(controlId)
      const ownForm = control instanceof HTMLButtonElement ? control.form : null
      const form = formId ? document.getElementById(formId) : ownForm
      if (event.defaultPrevented || !form || event.target !== form) return
      hadFocus.current = document.activeElement === control
      latest.current += 1
      setResets(latest.current)
    }
    window.addEventListener('reset', handleReset)
    return () => window.removeEventListener('reset', handleReset)
  }, [controlId, formId])

  useLayoutEffect(() => {
    if (resets === 0 || !hadFocus.current) return
    hadFocus.current = false
    document.getElementById(controlId)?.focus()
  }, [resets, controlId])

  return { key: resets, isCurrent: () => latest.current === resets }
}
