import { useCallback, useRef } from 'react'

const LENGTH = 4

/**
 * @param {{
 *   value: string
 *   onChange: (next: string) => void
 *   disabled?: boolean
 *   error?: string
 *   id?: string
 * }} props
 */
export function OtpInput({ value, onChange, disabled, error, id = 'otp' }) {
  const refs = useRef([])

  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '')

  const focusAt = useCallback((i) => {
    const el = refs.current[i]
    if (el) el.focus()
  }, [])

  const commit = useCallback(
    (nextDigits) => {
      const s = nextDigits.join('').slice(0, LENGTH)
      onChange(s)
      return s
    },
    [onChange],
  )

  function handleChange(i, raw) {
    const d = raw.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = d
    const s = commit(next)
    if (d && i < LENGTH - 1) focusAt(i + 1)
    if (s.length === LENGTH) refs.current[i]?.blur()
  }

  function handleKeyDown(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault()
      focusAt(i - 1)
    }
    if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault()
      focusAt(i - 1)
    }
    if (e.key === 'ArrowRight' && i < LENGTH - 1) {
      e.preventDefault()
      focusAt(i + 1)
    }
  }

  function handlePaste(e) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    const next = Array.from({ length: LENGTH }, (_, j) => text[j] ?? '')
    commit(next)
    focusAt(Math.min(text.length, LENGTH - 1))
  }

  const errId = `${id}-error`

  return (
    <div className="w-full space-y-1.5">
      <p
        id={`${id}-label`}
        className="block text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
      >
        Verification code
      </p>
      <div
        className="flex justify-center gap-2 sm:gap-3"
        role="group"
        aria-labelledby={`${id}-label`}
      >
        {digits.map((ch, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={ch}
            disabled={disabled}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errId : undefined}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={i === 0 ? handlePaste : undefined}
            className={`
              h-12 w-11 rounded-lg border border-[#e5e7eb] bg-white text-center font-mono text-lg font-semibold
              text-[#111111] outline-none transition-[box-shadow,border-color] duration-200
              focus:border-neutral-400 focus:ring-2 focus:ring-black/20
              dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:focus:border-neutral-500 dark:focus:ring-white/15
              sm:h-14 sm:w-12 sm:text-xl
              ${error ? 'border-red-300 dark:border-red-500/60' : ''}
              disabled:opacity-45
            `}
          />
        ))}
      </div>
      {error ? (
        <p id={errId} className="text-center text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
