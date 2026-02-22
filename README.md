# Lexical Rich Text Editor

A React-based document editor built with [Lexical](https://lexical.dev/), featuring tables, math expressions, Zustand state management, and auto-persistence.

---

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

---

## Features

- **Rich Text** — Bold, italic, underline, inline code, headings (H1–H3)
- **Tables** — Insert via toolbar, visual grid picker, editable cells
- **Math Expressions** — LaTeX via KaTeX, editable in-place (block or inline)
- **Auto-Save** — Debounced persistence to localStorage (1.5s after last change)
- **State Restore** — Editor state reloaded from storage on mount

---

## Architecture & Design Decisions

### Lexical Setup

The editor is initialized using `LexicalComposer` with a clean `initialConfig`. All plugin and command logic is extracted into dedicated files rather than inline inside components — this keeps the component tree readable and plugins independently testable.

Custom nodes (`MathNode`) extend `DecoratorNode`, which is the right Lexical primitive for nodes that render React components. Avoiding `createDOM` overrides except where strictly necessary keeps the editor's internal model intact.

### Component Structure

```
src/
├── components/
│   ├── Editor/       # LexicalComposer init, plugin wiring, state restore
│   ├── Toolbar/      # Pure UI — reads store, calls commands
│   ├── Math/         # MathRenderer (KaTeX) + MathModal
│   └── Table/        # TableModal (grid picker + inputs)
├── plugins/
│   ├── ToolbarPlugin.js   # Selection sync → UI store + command factories
│   └── AutoSavePlugin.jsx # Debounced save side-effect
├── nodes/
│   └── MathNode.jsx       # Custom DecoratorNode for LaTeX
├── store/
│   └── editorStore.js     # Zustand: editorStore + uiStore (separated)
└── services/
    └── persistenceService.js  # Async API abstraction over localStorage
```

### State Management (Zustand)

Two stores are intentionally separate:

| Store | Purpose |
|---|---|
| `useEditorStore` | Serialized editor JSON, save status, last-saved timestamp |
| `useUIStore` | Toolbar active states (bold/italic/etc.), modal visibility, loading |

This separation prevents toolbar formatting changes from triggering re-renders in components that only care about save state, and vice versa.

### Math Nodes

`MathNode` is a `DecoratorNode` — Lexical's primitive for nodes that render arbitrary React components. The node stores a `latex` string and an `inline` boolean in its internal state. Clicking a rendered expression activates an inline textarea editor; pressing Enter or the Save button commits the update back through `editor.update()`.

KaTeX renders client-side with `displayMode` toggled by the inline flag. The preview in the modal updates as you type.

### Table Support

Tables use `@lexical/table` via the `TablePlugin` and `INSERT_TABLE_COMMAND`. The `TableModal` is purely a UI concern — it collects rows/columns and fires the command. Table logic (structure, selection, cell editing) is fully handled by Lexical's built-in table utilities.

### Persistence Layer

`persistenceService.js` exposes three async functions (`saveEditorState`, `loadEditorState`, `clearEditorState`). They currently wrap `localStorage`, but the call sites in `AutoSavePlugin` and `Editor` are fully agnostic — swapping in a real API means changing only the service file.

Auto-save uses a 1.5s debounce inside `AutoSavePlugin`, which registers an `editor.registerUpdateListener`. It skips no-op updates by checking `dirtyElements` and `dirtyLeaves`.

---

## Notes

- **KaTeX vs MathJax**: KaTeX chosen for its fast synchronous rendering and small bundle size. MathJax has broader coverage but is heavier.
- **Inline table style**: Using `@lexical/table` keeps table handling robust and future-proof. A fully custom table node would offer more control but is significantly more implementation work for this scope.
- **No backend**: The persistence service is async-first by design so it reads identically to a real `fetch`-based implementation.
- **Error boundaries**: `LexicalErrorBoundary` is passed to `RichTextPlugin` per Lexical's recommendation to prevent editor crashes from bubbling to the app.
