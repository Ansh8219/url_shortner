export function Loader({ className = '' }) {
  return (
    <div
      className={`flex items-center justify-center py-12 ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e5e7eb] border-t-[#111111]" />
    </div>
  )
}
