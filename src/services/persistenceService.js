

const STORAGE_KEY = 'lexical_editor_state'


export async function saveEditorState(editorState) {
  try {
    const payload = {
      state: editorState,
      savedAt: new Date().toISOString(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return { success: true, timestamp: payload.savedAt }
  } catch (err) {
    console.error('[persistenceService] Failed to save:', err)
    return { success: false, timestamp: null }
  }
}


export async function loadEditorState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { state: null, savedAt: null }
    const payload = JSON.parse(raw)
    return { state: payload.state, savedAt: payload.savedAt }
  } catch (err) {
    console.error('[persistenceService] Failed to load:', err)
    return { state: null, savedAt: null }
  }
}


export async function clearEditorState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return { success: true }
  } catch (err) {
    console.error('[persistenceService] Failed to clear:', err)
    return { success: false }
  }
}
