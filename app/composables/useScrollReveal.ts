export function useScrollReveal() {
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending')
          observer?.unobserve(entry.target)
        }
      }
    }, { threshold: 0.08 })
    document.querySelectorAll('[data-reveal]').forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight) {
        element.classList.add('reveal-pending')
        observer?.observe(element)
      }
    })
  })
  onBeforeUnmount(() => observer?.disconnect())
}
