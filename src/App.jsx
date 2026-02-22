import React from 'react'
import Editor from './components/Editor/Editor'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-logo">✦ Lexical Editor</span>
          <span className="app-subtitle">Rich Text · Tables · Math</span>
        </div>
      </header>
      <main className="app-main">
        <div className="document-wrapper">
          <Editor />
        </div>
      </main>
    </div>
  )
}
