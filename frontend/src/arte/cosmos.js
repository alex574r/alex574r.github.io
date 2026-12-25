// Órbita de la portada de Arte (mismo cálculo que el original)
export function startCosmos(root) {
  const place = () => {
    const arms = root.querySelectorAll('.cosmos')
    const vh = window.innerHeight * 0.01
    const dist = window.innerWidth <= 600 ? `${30 * vh}px` : window.innerWidth <= 900 ? `${40 * vh}px` : '55vh'
    arms.forEach((arm, i) => {
      arm.style.transform = `rotate(${(360 / arms.length) * i}deg) translate(${dist})`
      arm.querySelectorAll('.cosmos-item').forEach((item, j) => (item.style.animationDelay = `${j * 0.5}s`))
    })
  }
  place()
  window.addEventListener('resize', place)
}
