import { useEffect, useRef } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { useEditorStore } from '../store/editorStore'
import { saveEditorState } from '../services/persistenceService'

const DEBOUNCE_MS = 1500

export function AutoSavePlugin() {
  const [editor] = useLexicalComposerContext()
  const { setSaving, setLastSaved, setSerializedState } = useEditorStore()
  const timerRef = useRef(null)

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState, dirtyElements, dirtyLeaves }) => {
      // Skip no-op updates
      if (dirtyElements.size === 0 && dirtyLeaves.size === 0) return

      const serialized = editorState.toJSON()
      setSerializedState(serialized)

      if (timerRef.current) clearTimeout(timerRef.current)

      timerRef.current = setTimeout(async () => {
        setSaving(true)
        const { success, timestamp } = await saveEditorState(serialized)
        setSaving(false)
        if (success) setLastSaved(timestamp)
      }, DEBOUNCE_MS)
    })
  }, [editor])

  return null
}
