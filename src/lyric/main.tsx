import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/inter'
import '../template.css'
import '../dolfin.css'
import '../v2/v2.css'
import './lyric.css'
import { AppLyric } from './AppLyric'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppLyric />
  </React.StrictMode>,
)
