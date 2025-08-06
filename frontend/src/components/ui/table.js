// src/components/ui/table.js

import React from "react"

export function Table({ children, className = "" }) {
  return (
    <table className={"min-w-full border-collapse border border-gray-300 " + className}>
      {children}
    </table>
  )
}

export function TableHeader({ children, className = "" }) {
  return (
    <thead className={"bg-gray-100 " + className}>
      {children}
    </thead>
  )
}

export function TableBody({ children, className = "" }) {
  return (
    <tbody className={className}>
      {children}
    </tbody>
  )
}

export function TableRow({ children, className = "" }) {
  return (
    <tr className={"border-b border-gray-300 " + className}>
      {children}
    </tr>
  )
}

export function TableHead({ children, className = "" }) {
  return (
    <th
      scope="col"
      className={
        "text-left px-4 py-2 font-semibold text-gray-700 border-r border-gray-300 " +
        className
      }
    >
      {children}
    </th>
  )
}

export function TableCell({ children, className = "" }) {
  return (
    <td
      className={
        "px-4 py-2 border-r border-gray-300 text-gray-800 " + className
      }
    >
      {children}
    </td>
  )
}
