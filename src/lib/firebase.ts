import { initializeApp } from 'firebase/app'
import { getAnalytics, logEvent, Analytics } from 'firebase/analytics'

const firebaseConfig = {
  apiKey: 'AIzaSyA1PpZvFAMFoP53O8xJtiB_rd381FfplWI',
  authDomain: 'convertlink-21b56.firebaseapp.com',
  projectId: 'convertlink-21b56',
  storageBucket: 'convertlink-21b56.firebasestorage.app',
  messagingSenderId: '24240985689',
  appId: '1:24240985689:web:f95cc3e524d0dd7555c348',
  measurementId: 'G-5LWRXSD99S',
}

const app = initializeApp(firebaseConfig)

let analytics: Analytics | null = null

// Analytics chỉ chạy trên browser (không chạy khi SSR)
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app)
}

// ─── Event helpers ────────────────────────────────────────────────────────────

export function trackExtractLinks(linkCount: number) {
  if (!analytics) return
  logEvent(analytics, 'extract_links', { link_count: linkCount })
}

export function trackReplaceLinks(linkCount: number) {
  if (!analytics) return
  logEvent(analytics, 'replace_links', { link_count: linkCount })
}

export function trackCopyResult() {
  if (!analytics) return
  logEvent(analytics, 'copy_result')
}

export function trackReset() {
  if (!analytics) return
  logEvent(analytics, 'reset_app')
}

export { app, analytics }
