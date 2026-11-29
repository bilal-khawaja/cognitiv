import { useEffect, useRef } from 'react'
import { createRibbonField } from './createRibbonField'

// Light-mode ribbon field. The library component has a fixed black background,
// so light mode uses the local renderer, which can change it.
function RibbonFieldLight({ active }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const fieldRef = useRef(null)

  useEffect(() => {
    const field = createRibbonField(containerRef.current, canvasRef.current)
    if (!field) return
    field.setTheme('light')
    fieldRef.current = field
    return () => {
      field.destroy()
      fieldRef.current = null
    }
  }, [])

  useEffect(() => {
    fieldRef.current?.setActive(active)
  }, [active])

  return (
    <div ref={containerRef} className="size-full">
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  )
}

export default RibbonFieldLight
