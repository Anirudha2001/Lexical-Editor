import { create } from 'zustand'


export const useEditorStore = create((set) => ({
  serializedState: null,
  lastSaved: null,
  isSaving: false,

  setSerializedState: (state) => set({ serializedState: state }),

  setSaving: (isSaving) => set({ isSaving }),

  setLastSaved: (time) => set({ lastSaved: time }),
}))


export const useUIStore = create((set) => ({
  // Toolbar state
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isCode: false,
  blockType: 'paragraph',

  // Modal state
  showTableModal: false,
  showMathModal: false,

  // Loading
  isLoading: false,

  // Setters
  setFormat: (formats) => set(formats),
  setBlockType: (blockType) => set({ blockType }),
  setShowTableModal: (show) => set({ showTableModal: show }),
  setShowMathModal: (show) => set({ showMathModal: show }),
  setIsLoading: (isLoading) => set({ isLoading }),
}))
