/**
 * Client theme for the template's lighting: the page shader's wash and light
 * rays, the glass rims and the hero ripple all read from here.
 * Salesken used blues; Dolfin uses its lagoon teal with a lime glint.
 */
export const theme = {
  client: 'Dolfin',
  washSky: [220, 243, 228], // pale mint wash at the top of the page (mockup teal→lime)
  washDeep: [0, 126, 138], // #007E8A
  light: [24, 156, 166], // the light rays
  rimHi: [226, 250, 205],
  rimLo: [150, 214, 208],
  refraction: [
    [218, 255, 135], // #DAFF87 lime
    [51, 152, 167], // #3398A7 lagoon
    [0, 126, 138], // #007E8A teal
  ],
  glow: [240, 255, 222],
} as const

export const vec3 = (c: readonly number[]) => `vec3(${c.map((v) => (v / 255).toFixed(3)).join(', ')})`

export function applyThemeVars(el: HTMLElement = document.documentElement) {
  const j = (c: readonly number[]) => c.join(',')
  el.style.setProperty('--light-rgb', j(theme.light))
  el.style.setProperty('--rim-hi-rgb', j(theme.rimHi))
  el.style.setProperty('--rim-lo-rgb', j(theme.rimLo))
}
