import React, { useState } from 'react'
import { useUIStore } from '../../store/editorStore'

export default function TableModal({ onInsert }) {
  const setShowTableModal = useUIStore((s) => s.setShowTableModal)
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [hovered, setHovered] = useState(null)

  const handleInsert = () => {
    onInsert(rows, cols)
    setShowTableModal(false)
  }

  // Visual grid picker (max 8x8)
  const GRID = 8
  const pickRows = hovered ? hovered[0] : rows
  const pickCols = hovered ? hovered[1] : cols

  return (
    <div className="modal-overlay" onClick={() => setShowTableModal(false)}>
      <div className="modal-box modal-box-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Insert Table</h3>
          <button className="modal-close" onClick={() => setShowTableModal(false)}>✕</button>
        </div>

        <div className="modal-body">
          {/* Visual grid picker */}
          <div className="table-grid-picker">
            {Array.from({ length: GRID }).map((_, r) =>
              Array.from({ length: GRID }).map((_, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`grid-cell ${r < pickRows && c < pickCols ? 'grid-cell-active' : ''}`}
                  onMouseEnter={() => setHovered([r + 1, c + 1])}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => { setRows(r + 1); setCols(c + 1) }}
                />
              ))
            )}
          </div>
          <div className="table-grid-label">{pickRows} × {pickCols}</div>

          <div className="modal-inputs">
            <label className="modal-label">
              Rows
              <input
                type="number"
                className="modal-input"
                min={1} max={20}
                value={rows}
                onChange={(e) => setRows(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </label>
            <label className="modal-label">
              Columns
              <input
                type="number"
                className="modal-input"
                min={1} max={20}
                value={cols}
                onChange={(e) => setCols(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </label>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setShowTableModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleInsert}>Insert Table</button>
        </div>
      </div>
    </div>
  )
}
