// Aparición al hacer scroll: añade .revealed a cada .reveal
export function observeReveal(root, threshold) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('revealed')
      observer.unobserve(entry.target)
    })
  }, { threshold })
  root.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
}
