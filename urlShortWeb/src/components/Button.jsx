const variants = {
  primary:
    'button-primary rounded-lg px-4 py-2.5 text-sm font-medium transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]',
  secondary:
    'rounded-lg border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] transition-all duration-200 hover:bg-neutral-50 hover:scale-[1.02] active:scale-[0.98] dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:hover:bg-white/10',
  ghost:
    'rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-600 transition-all duration-200 hover:bg-neutral-100 hover:text-[#111111] hover:scale-[1.02] active:scale-[0.98] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100',
  danger:
    'rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 transition-all duration-200 hover:bg-red-50 hover:scale-[1.02] active:scale-[0.98] dark:border-red-900/50 dark:bg-black dark:text-red-400 dark:hover:bg-red-950/40',
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  disabled,
  loading,
  type = 'button',
  ...props
}) {
  const v = variants[variant] ?? variants.primary
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        disabled:opacity-45 disabled:pointer-events-none
        ${v}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  )
}
