export function Alert({ variant, children, className = "", ...props }) {
  const baseClasses = "relative w-full rounded-lg border p-4 flex items-start space-x-2"
  const variantClasses = {
    default: "bg-background text-foreground border-border",
    destructive: "border-red-200 bg-red-50 text-red-900 [&>svg]:text-red-600",
  }

  const classes = `${baseClasses} ${variantClasses[variant] || variantClasses.default} ${className}`

  return (
    <div className={classes} role="alert" {...props}>
      {children}
    </div>
  )
}

export function AlertDescription({ children, className = "", ...props }) {
  return (
    <div className={`text-sm [&_p]:leading-relaxed ${className}`} {...props}>
      {children}
    </div>
  )
}
