import { Children, cloneElement, isValidElement, type ReactNode } from 'react'

function magneticLetters(node: ReactNode, key = 'text', keepWords = false): ReactNode {
  if (typeof node === 'string' || typeof node === 'number') {
    if (keepWords)
      return String(node)
        .split(/(\s+)/)
        .map((word, index) =>
          /\s/.test(word) ? (
            word
          ) : (
            <span className="pointer-text__word" key={`${key}-word-${index}`}>
              {magneticLetters(word, `${key}-${index}`)}
            </span>
          ),
        )
    return Array.from(String(node), (letter, index) => (
      <span className="pointer-text__letter" key={`${key}-${index}`}>
        <span className="pointer-text__reveal">{letter}</span>
      </span>
    ))
  }
  if (Array.isArray(node))
    return node.map((child, index) => magneticLetters(child, `${key}-${index}`, keepWords))
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children) {
    return cloneElement(node, undefined, magneticLetters(node.props.children, key, keepWords))
  }
  return node
}

export default function PointerText({
  children,
  letters = false,
  keepWords = false,
}: {
  children: ReactNode
  letters?: boolean
  keepWords?: boolean
}) {
  return (
    <span className="pointer-text" data-magnetic-letters={letters || undefined}>
      {magneticLetters(Children.toArray(children), 'text', keepWords)}
    </span>
  )
}
