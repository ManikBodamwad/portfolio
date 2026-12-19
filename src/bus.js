// Tiny shared state between the DOM layer and the 3D scene.
export const bus = {
  enteredAt: null, // performance.now() ms when the visitor entered
  reduced:
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  boost: 0, // extra energy 0..1, decays; set by hover/click moments
}
