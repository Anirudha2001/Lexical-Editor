import { useEffect, useCallback } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  COMMAND_PRIORITY_NORMAL,
} from 'lexical'
import {
  $createHeadingNode,
  $isHeadingNode,
  $createQuoteNode,
} from '@lexical/rich-text'
import { $setBlocksType } from '@lexical/selection'
import { $isTableSelection } from '@lexical/table'
import { INSERT_TABLE_COMMAND } from '@lexical/table'
import { $createParagraphNode, $getNodeByKey } from 'lexical'
import { useUIStore } from '../store/editorStore'
import { $createMathNode } from '../nodes/MathNode'


export function useToolbarPlugin() {
  const [editor] = useLexicalComposerContext()
  const setFormat = useUIStore((s) => s.setFormat)
  const setBlockType = useUIStore((s) => s.setBlockType)

  // Sync selection → UI store
  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection()
        if (!$isRangeSelection(selection) && !$isTableSelection(selection)) return

        if ($isRangeSelection(selection)) {
          setFormat({
            isBold: selection.hasFormat('bold'),
            isItalic: selection.hasFormat('italic'),
            isUnderline: selection.hasFormat('underline'),
            isCode: selection.hasFormat('code'),
          })

          const anchorNode = selection.anchor.getNode()
          const element = anchorNode.getKey() === 'root'
            ? anchorNode
            : anchorNode.getTopLevelElementOrThrow()

          if ($isHeadingNode(element)) {
            setBlockType(element.getTag())
          } else {
            setBlockType(element.getType())
          }
        }
      })
    })
  }, [editor, setFormat, setBlockType])

  // Commands
  const formatText = useCallback((format) => {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)
  }, [editor])

  const setHeading = useCallback((tag) => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createHeadingNode(tag))
      }
    })
  }, [editor])

  const setParagraph = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createParagraphNode())
      }
    })
  }, [editor])

  const insertTable = useCallback((rows, cols) => {
    editor.dispatchCommand(INSERT_TABLE_COMMAND, {
      rows: String(rows),
      columns: String(cols),
      includeHeaders: true,
    })
  }, [editor])

  const insertMath = useCallback((latex, inline) => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        const mathNode = $createMathNode(latex, inline)
        selection.insertNodes([mathNode])
      }
    })
  }, [editor])

  return { formatText, setHeading, setParagraph, insertTable, insertMath }
}
