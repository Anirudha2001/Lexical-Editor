import React, { useState } from 'react'
import katex from 'katex'
import { useUIStore } from '../../store/editorStore'

const EXAMPLES = [
  { label: 'Quadratic', value: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { label: 'Integral', value: '\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}' },
  { label: 'Summation', value: '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}' },
  { label: 'Matrix', value: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
]

export default function MathModal({ onInsert }) {
  const setShowMathModal = useUIStore((s) => s.setShowMathModal)
  const [latex, setLatex] = useState('E = mc^2')
  const [inline, setInline] = useState(false)

  const preview = React.useMemo(() => {
    try {
      return katex.renderToString(latex, { throwOnError: false, displayMode: !inline })
    } catch {
      return null
    }
  }, [latex, inline])

  const handleInsert = () => {
    if (latex.trim()) {
      onInsert(latex.trim(), inline)
      setShowMathModal(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={() => setShowMathModal(false)}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Insert Math Expression</h3>
          <button className="modal-close" onClick={() => setShowMathModal(false)}>✕</button>
        </div>

        <div className="modal-body">
          <label className="modal-label">LaTeX Expression</label>
          <textarea
            className="modal-textarea"
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            placeholder="e.g. E = mc^2"
            rows={3}
            autoFocus
          />

          <div className="modal-examples">
            <span className="modal-label">Examples:</span>
            <div className="example-chips">
              {EXAMPLES.map((ex) => (
                <button key={ex.label} className="example-chip" onClick={() => setLatex(ex.value)}>
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-toggle">
            <label>
              <input
                type="checkbox"
                checked={inline}
                onChange={(e) => setInline(e.target.checked)}
              />
              <span>Inline (renders within text)</span>
            </label>
          </div>

          {preview && (
            <div className="modal-preview">
              <span className="modal-label">Preview</span>
              <div className="preview-output" dangerouslySetInnerHTML={{ __html: preview }} />
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setShowMathModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleInsert}>Insert</button>
        </div>
      </div>
    </div>
  )
}
