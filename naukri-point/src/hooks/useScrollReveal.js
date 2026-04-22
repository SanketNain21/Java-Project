import { useEffect, useRef } from 'react'

/**
 * useScrollReveal — triggers CSS animation when elements scroll into view.
 * 
 * Usage:
 *   const ref = useScrollReveal()             // default fade-up
 *   const ref = useScrollReveal('left')       // slide from left
 *   const ref = useScrollReveal('right', 200) // slide from right, 200ms delay
 * 
 * Apply `ref` to any container element. Add class `reveal-child` to children
 * for staggered animations.
 */
export default function useScrollReveal(direction = 'up', delay = 0, threshold = 0.15) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Add initial hidden class
    el.classList.add('reveal', `reveal-${direction}`)
    if (delay) el.style.transitionDelay = `${delay}ms`

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('reveal-visible')
          // Stagger children
          const children = el.querySelectorAll('.reveal-child')
          children.forEach((child, i) => {
            child.style.transitionDelay = `${delay + i * 100}ms`
            child.classList.add('reveal-child-visible')
          })
          observer.unobserve(el)
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [direction, delay, threshold])

  return ref
}
