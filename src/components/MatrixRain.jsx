import { useEffect, useRef } from 'react'

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFXZ$#*+=<>'

// Falling-code background, kept faint so cards stay readable.
export default function MatrixRain() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const fontSize = 16
    let width = 0
    let height = 0
    let columns = 0
    let drops = []
    let raf = 0

    const resize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
      columns = Math.ceil(width / fontSize)
      drops = Array.from({ length: columns }, () => Math.random() * -40)
    }
    resize()
    window.addEventListener('resize', resize)

    const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]

    const frame = () => {
      ctx.fillStyle = 'rgba(4, 7, 4, 0.12)'
      ctx.fillRect(0, 0, width, height)
      ctx.font = `${fontSize}px ui-monospace, monospace`
      for (let i = 0; i < columns; i++) {
        const x = i * fontSize
        const y = drops[i] * fontSize
        if (y > 0) {
          ctx.fillStyle = '#d7ffe4' // bright head
          ctx.fillText(glyph(), x, y)
        }
        if (y > height && Math.random() > 0.975) drops[i] = 0
        drops[i]++
      }
      raf = requestAnimationFrame(frame)
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      // one static frame, no animation
      ctx.fillStyle = '#040704'
      ctx.fillRect(0, 0, width, height)
      ctx.font = `${fontSize}px ui-monospace, monospace`
      for (let i = 0; i < columns; i++) {
        const y = Math.random() * height
        ctx.fillStyle = 'rgba(0, 255, 65, 0.35)'
        ctx.fillText(glyph(), i * fontSize, y)
      }
    } else {
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-40"
    />
  )
}
