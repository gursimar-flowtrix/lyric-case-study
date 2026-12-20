import ReactDOM from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/plus-jakarta-sans'
import './late.css'
import './zoomgrid.css'
import { ZoomGridInner } from './tpl/ZoomGrid'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <div style={{ padding: 32, textAlign: 'center' }}>
    <p style={{ margin: '0 0 16px', color: '#013752', fontSize: 14 }}>Zoom-grid demo · in place of the Finance / RevOps tile (shown at tile size)</p>
    <div style={{ position: 'relative', width: 474, height: 600, borderRadius: 24, overflow: 'hidden', margin: '0 auto', boxShadow: '0 20px 50px #01375233' }}>
      <ZoomGridInner on />
    </div>
  </div>,
)
