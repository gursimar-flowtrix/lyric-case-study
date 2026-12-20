import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource/jetbrains-mono/400.css' // only the palette tile's hex codes
import '../template.css'
import '../dolfin.css'
import './v2.css'
import { AppV2 } from './AppV2'
import { tempo } from '../tpl/motion'

// V2 moves through the auto-playing tiles faster than V1
tempo.hold = 0.5
tempo.move = 0.75

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppV2 />
  </React.StrictMode>,
)
