import { forwardRef } from 'react'

export const Input = forwardRef(function Input(
  { label, error, id, className = '', ...props },
  ref,
) {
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
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errId : undefined}
        {...props}
        className={`
          w-full rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-sm text-[#111111]
          placeholder:text-neutral-400 outline-none transition-[box-shadow,border-color] duration-200
          focus:border-neutral-400 focus:ring-2 focus:ring-black/20
          dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-500
          dark:focus:border-neutral-500 dark:focus:ring-white/15
          ${error ? 'border-red-300 dark:border-red-500/60' : ''}
          ${className}
        `}
      />
      {error ? (
        <p id={errId} className="text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
})
