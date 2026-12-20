import { useEffect, useRef } from 'react'

// Animated analogue-style static shown in the preview while a channel
// is tuning (between switch and first playing frame). Mid-res canvas
// smooth-scaled to fill the screen; fine grain at both preview and
// fullscreen sizes without per-pixel cost at display resolution.
export default function StaticNoise() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    const img = ctx.createImageData(width, height)
    let raf = 0
    let frame = 0

    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (++frame % 2) return // ~30fps is plenty for static
      const data = img.data
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255 | 0
        data[i] = data[i + 1] = data[i + 2] = v
        data[i + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={canvasRef} className="preview-noise" width="320" height="180" aria-hidden="true" />
}
