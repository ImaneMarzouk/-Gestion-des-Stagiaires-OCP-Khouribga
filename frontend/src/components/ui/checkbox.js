import * as React from "react"

export const Checkbox = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <input
      type="checkbox"
      ref={ref}
      className={`h-4 w-4 rounded border border-gray-300 text-emerald-600 focus:ring focus:ring-emerald-300 ${className}`}
      {...props}
    />
  )
})
Checkbox.displayName = "Checkbox"
