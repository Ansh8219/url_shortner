import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function PasswordInput({
  label,
  error,
  id,
  className = '',
  value,
  onChange,
  autoComplete,
  placeholder,
  ...rest
}) {
  const [visible, setVisible] = useState(false)
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  const errId = `${inputId}-error`

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errId : undefined}
          className={`
            w-full rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2.5 pr-11 text-sm text-[#111111]
            placeholder:text-neutral-400 outline-none transition-[box-shadow,border-color] duration-200
            focus:border-neutral-400 focus:ring-2 focus:ring-black/20
            dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-500
            dark:focus:border-neutral-500 dark:focus:ring-white/15
            ${error ? 'border-red-300 dark:border-red-500/60' : ''}
            ${className}
          `}
          {...rest}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          ) : (
            <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          )}
        </button>
      </div>
      {error ? (
        <p id={errId} className="text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
