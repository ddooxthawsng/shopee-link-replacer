import { loadTheme, type ThemeId } from './theme'

export interface AppConfig {
  useStickyHeader: boolean
  batchSize: number
  compactBatch: boolean
  theme: ThemeId
  isCompactApp: boolean
  inputMode: 'textarea' | 'batch'
  hideSlotInput: boolean // New feature
}

const SETTINGS_KEY = 'slr-app-settings'

export function loadStoredConfig(): AppConfig {
  const theme = loadTheme()
  const defaults: AppConfig = {
    useStickyHeader: false,
    batchSize: 5,
    compactBatch: false,
    theme,
    isCompactApp: false,
    inputMode: 'textarea',
    hideSlotInput: false
  }

  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    if (!saved) return defaults
    const parsed = JSON.parse(saved)
    
    if ('useDrawer' in parsed) {
        parsed.useStickyHeader = parsed.useDrawer
        delete parsed.useDrawer
    }

    return { ...defaults, ...parsed, theme }
  } catch {
    return defaults
  }
}

export function saveStoredConfig(config: AppConfig) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(config))
}
