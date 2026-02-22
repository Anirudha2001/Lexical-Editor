import React, { useEffect } from 'react'
import { LexicalComposer } from '@lexical/react/LexicalComposer'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { TablePlugin } from '@lexical/react/LexicalTablePlugin'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { HeadingNode, QuoteNode } from '@lexical/rich-text'
import { TableNode, TableCellNode, TableRowNode } from '@lexical/table'

import { MathNode } from '../../nodes/MathNode'
import { AutoSavePlugin } from '../../plugins/AutoSavePlugin'
import { useToolbarPlugin } from '../../plugins/ToolbarPlugin'
import { useUIStore } from '../../store/editorStore'
import { useEditorStore } from '../../store/editorStore'
import { loadEditorState } from '../../services/persistenceService'

import Toolbar from '../Toolbar/Toolbar'
import TableModal from '../Table/TableModal'
import MathModal from '../Math/MathModal'

const editorTheme = {
  heading: {
    h1: 'editor-h1',
    h2: 'editor-h2',
    h3: 'editor-h3',
  },
  text: {
    bold: 'editor-bold',
    italic: 'editor-italic',
    underline: 'editor-underline',
    code: 'editor-code-inline',
  },
  table: 'editor-table',
  tableCell: 'editor-table-cell',
  tableRow: 'editor-table-row',
  tableCellHeader: 'editor-table-cell-header',
}

const editorNodes = [HeadingNode, QuoteNode, TableNode, TableCellNode, TableRowNode, MathNode]


function EditorInner() {
  const [editor] = useLexicalComposerContext()
  const commands = useToolbarPlugin()
  const { showTableModal, showMathModal } = useUIStore()
  const { setIsLoading } = useUIStore()

  // Restore state on mount
  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    loadEditorState().then(({ state }) => {
      if (!isMounted || !state) { setIsLoading(false); return }
      try {
        const parsed = editor.parseEditorState(state)
        editor.setEditorState(parsed)
      } catch (e) {
        console.warn('[Editor] Could not restore state:', e)
      }
      setIsLoading(false)
    })
    return () => { isMounted = false }
  }, [])

  return (
    <>
      <Toolbar commands={commands} />

      <div className="editor-container">
        <RichTextPlugin
          contentEditable={<ContentEditable className="editor-content" spellCheck />}
          placeholder={<div className="editor-placeholder">Start writing your document…</div>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <TablePlugin />
        <AutoSavePlugin />
      </div>

      {showTableModal && <TableModal onInsert={commands.insertTable} />}
      {showMathModal && <MathModal onInsert={commands.insertMath} />}
    </>
  )
}


export default function Editor() {
  const initialConfig = {
    namespace: 'RichEditor',
    theme: editorTheme,
    nodes: editorNodes,
    onError: (err) => console.error('[LexicalEditor]', err),
  }

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <EditorInner />
    </LexicalComposer>
  )
}
