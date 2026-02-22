import React, { useState } from 'react'
import katex from 'katex'
import { useLexicalNodeSelection } from '@lexical/react/useLexicalNodeSelection'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $getNodeByKey } from 'lexical'
import { $isMathNode } from '../../nodes/MathNode'


export default function MathRenderer({ latex, inline, nodeKey, editor }) {
  const [isSelected, setSelected, clearSelection] = useLexicalNodeSelection(nodeKey)
  const [isEditing, setIsEditing] = useState(false)
  const [draftLatex, setDraftLatex] = useState(latex)

  const rendered = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: !inline,
      })
    } catch {
      return `<span style="color:red">Invalid LaTeX</span>`
    }
  }, [latex, inline])

  const draftRendered = React.useMemo(() => {
    try {
      return katex.renderToString(draftLatex, {
        throwOnError: false,
        displayMode: !inline,
      })
    } catch {
      return null
    }
  }, [draftLatex, inline])

  const commitEdit = () => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isMathNode(node)) {
        node.setLatex(draftLatex)
      }
    })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <span className={`math-edit-container ${inline ? 'inline' : 'block'}`}>
        <span className="math-edit-inner">
          <textarea
            className="math-textarea"
            value={draftLatex}
            onChange={(e) => setDraftLatex(e.target.value)}
            rows={inline ? 1 : 3}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                commitEdit()
              }
              if (e.key === 'Escape') {
                setDraftLatex(latex)
                setIsEditing(false)
              }
            }}
          />
          {draftRendered && (
            <span
              className="math-preview"
              dangerouslySetInnerHTML={{ __html: draftRendered }}
            />
          )}
          <span className="math-edit-actions">
            <button className="math-btn math-btn-save" onClick={commitEdit}>Save</button>
            <button className="math-btn math-btn-cancel" onClick={() => { setDraftLatex(latex); setIsEditing(false) }}>Cancel</button>
          </span>
        </span>
      </span>
    )
  }

  return (
    <span
      className={`math-rendered ${inline ? 'inline' : 'block'} ${isSelected ? 'selected' : ''}`}
      onClick={() => setIsEditing(true)}
      title="Click to edit math expression"
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  )
}
