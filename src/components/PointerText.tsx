import type { ReactNode } from 'react'

export default function PointerText({ children, letters = false }: {
  children: ReactNode
  letters?: boolean
}) {
  if (letters && typeof children === 'string') {
    return Array.from(children, (letter, index) =>
      <span className="pointer-text pointer-text--letter" key={index}>{letter}</span>,
    )
  }

  return <span className="pointer-text">{children}</span>
}
