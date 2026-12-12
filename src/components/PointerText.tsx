import { Children, cloneElement, isValidElement, type ReactNode } from 'react'

function magneticLetters(node: ReactNode, key = 'text'): ReactNode {
  if (typeof node === 'string' || typeof node === 'number') {
    return Array.from(String(node), (letter, index) => (
      <span className="pointer-text__letter" key={`${key}-${index}`}>
        <span className="pointer-text__reveal">{letter}</span>
      </span>
    ))
  }
  if (Array.isArray(node)) return node.map((child, index) => magneticLetters(child, `${key}-${index}`))
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children) {
    return cloneElement(node, undefined, magneticLetters(node.props.children, key))
  }
  return node
}

export default function PointerText({
  children,
  letters = false,
}: {
  children: ReactNode
  letters?: boolean
}) {
  return (
    <span className="pointer-text" data-magnetic-letters={letters || undefined}>
      {magneticLetters(Children.toArray(children))}
    </span>
  )
}
