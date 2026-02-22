import { DecoratorNode } from 'lexical'
import React, { Suspense } from 'react'

const MathRenderer = React.lazy(() => import('../components/Math/MathRenderer'))


export class MathNode extends DecoratorNode {
  __latex
  __inline

  static getType() {
    return 'math'
  }

  static clone(node) {
    return new MathNode(node.__latex, node.__inline, node.__key)
  }

  constructor(latex, inline = false, key) {
    super(key)
    this.__latex = latex
    this.__inline = inline
  }

  static importJSON(serializedNode) {
    return $createMathNode(serializedNode.latex, serializedNode.inline)
  }

  exportJSON() {
    return {
      type: 'math',
      version: 1,
      latex: this.__latex,
      inline: this.__inline,
    }
  }

  createDOM() {
    const el = document.createElement(this.__inline ? 'span' : 'div')
    el.className = this.__inline ? 'math-node math-inline' : 'math-node math-block'
    return el
  }

  updateDOM(prevNode, dom) {
    // Only update if inline flag changes
    return prevNode.__inline !== this.__inline
  }

  getLatex() {
    return this.__latex
  }

  isInline() {
    return this.__inline
  }

  setLatex(latex) {
    const writable = this.getWritable()
    writable.__latex = latex
  }

  decorate(editor) {
    return (
      <Suspense fallback={<span>...</span>}>
        <MathRenderer
          latex={this.__latex}
          inline={this.__inline}
          nodeKey={this.__key}
          editor={editor}
        />
      </Suspense>
    )
  }
}

export function $createMathNode(latex, inline = false) {
  return new MathNode(latex, inline)
}

export function $isMathNode(node) {
  return node instanceof MathNode
}
