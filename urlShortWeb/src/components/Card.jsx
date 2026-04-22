export function Card({ children, className = '', ...rest }) {
  return (
    <div
      className={`card shadow-sm transition-shadow duration-200 hover:shadow-md ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
