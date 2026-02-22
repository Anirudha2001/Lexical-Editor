import React from 'react'
import { useUIStore } from '../../store/editorStore'
import { useEditorStore } from '../../store/editorStore'

const ToolbarDivider = () => <div className="toolbar-divider" />

const ToolbarButton = ({ active, onClick, title, children, disabled }) => (
  <button
    className={`toolbar-btn ${active ? 'toolbar-btn-active' : ''}`}
    onClick={onClick}
    title={title}
    disabled={disabled}
    type="button"
  >
    {children}
  </button>
)

export default function Toolbar({ commands }) {
  const { isBold, isItalic, isUnderline, isCode, blockType, setShowTableModal, setShowMathModal } = useUIStore()
  const { isSaving, lastSaved } = useEditorStore()

  const { formatText, setHeading, setParagraph } = commands

  const formattedTime = lastSaved
    ? new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        {/* Block type */}
        <select
          className="toolbar-select"
          value={blockType}
          onChange={(e) => {
            const val = e.target.value
            if (val === 'paragraph') setParagraph()
            else setHeading(val)
          }}
        >
          <option value="paragraph">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>

        <ToolbarDivider />

        {/* Text format */}
        <ToolbarButton active={isBold} onClick={() => formatText('bold')} title="Bold (⌘B)">
          <b>B</b>
        </ToolbarButton>
        <ToolbarButton active={isItalic} onClick={() => formatText('italic')} title="Italic (⌘I)">
          <i>I</i>
        </ToolbarButton>
        <ToolbarButton active={isUnderline} onClick={() => formatText('underline')} title="Underline (⌘U)">
          <u>U</u>
        </ToolbarButton>
        <ToolbarButton active={isCode} onClick={() => formatText('code')} title="Inline Code">
          {'</>'}
        </ToolbarButton>

        <ToolbarDivider />

        {/* Insert */}
        <ToolbarButton onClick={() => setShowTableModal(true)} title="Insert Table">
          ⊞ Table
        </ToolbarButton>
        <ToolbarButton onClick={() => setShowMathModal(true)} title="Insert Math Expression">
          ∑ Math
        </ToolbarButton>
      </div>

      <div className="toolbar-right">
        {isSaving && <span className="save-status saving">Saving…</span>}
        {!isSaving && formattedTime && (
          <span className="save-status saved">Saved {formattedTime}</span>
        )}
      </div>
    </div>
  )
}
