export type ThemeId = 'light' | 'dark'

export interface Theme {
  id: ThemeId
  name: string
  colors: {
    primary: string
    [key: string]: string
  }
}

export const THEMES: Theme[] = [
  {
    id: 'light',
    name: 'Light',
    colors: { primary: '#ee4d2d' }
  },
  {
    id: 'dark',
    name: 'Dark',
    colors: { primary: '#ee4d2d' }
  }
]

export function loadTheme(): ThemeId {
  const saved = localStorage.getItem('slr-theme') as ThemeId
  if (saved && (saved === 'light' || saved === 'dark')) return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(id: ThemeId) {
  document.documentElement.setAttribute('data-theme', id)
}

export function saveTheme(id: ThemeId) {
  localStorage.setItem('slr-theme', id)
  applyTheme(id)
}

export function initTheme() {
  const theme = loadTheme()
  applyTheme(theme)
}