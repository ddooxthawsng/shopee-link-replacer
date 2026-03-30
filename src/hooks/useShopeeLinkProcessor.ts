import { useState } from 'react'

/**
 * Robust link parser to extract Shopee URLs.
 */
export function parseNewLinks(text: string): string[] {
  if (!text) return []
  const regex = /https?:\/\/[^\s"'<>]+\b/g
  const matches = text.match(regex) || []
  return matches.filter(url => 
    url.includes('shopee.vn') || 
    url.includes('shp.ee') || 
    url.includes('shopee.com') ||
    url.includes('shope.ee')
  )
}

export type AppState = 'INPUT_TEXT' | 'WAIT_NEW_LINKS' | 'RESULT'

export interface LinkLog {
  original: string
  new: string
  success: boolean
  error?: string
}

export interface ProcessorState {
  appState: AppState
  error: string | null
  extractedLinks: string[]
  newLinks: string[] // Added
  resultText: string // Renamed from replacedContent
  isLoading: boolean
}

export function useShopeeLinkProcessor() {
  const [state, setState] = useState<ProcessorState>({
    appState: 'INPUT_TEXT',
    error: null,
    extractedLinks: [],
    newLinks: [],
    resultText: '',
    isLoading: false
  })

  const [sourceText, setSourceText] = useState('')

  const processInputText = (text: string) => {
    if (!text.trim()) return
    setState(s => ({ ...s, isLoading: true, error: null }))

    setTimeout(() => {
      const links = parseNewLinks(text)
      if (links.length === 0) {
        setState(s => ({ 
          ...s, 
          isLoading: false, 
          error: 'Không tìm thấy link Shopee nào trong nội dung này.' 
        }))
        return
      }
      setSourceText(text)
      setState(s => ({
        ...s,
        appState: 'WAIT_NEW_LINKS',
        extractedLinks: links,
        isLoading: false
      }))
    }, 600)
  }

  const processNewLinks = (newLinksRaw: string) => {
    const freshNewLinks = parseNewLinks(newLinksRaw)
    
    if (freshNewLinks.length !== state.extractedLinks.length) {
      setState(s => ({
        ...s,
        error: `Số lượng link mới (${freshNewLinks.length}) không khớp với số lượng link cũ (${state.extractedLinks.length}).`
      }))
      return
    }

    setState(s => ({ ...s, isLoading: true, error: null }))

    setTimeout(() => {
      let finalContent = sourceText

      state.extractedLinks.forEach((oldLink, index) => {
        const newLink = freshNewLinks[index]
        if (finalContent.includes(oldLink)) {
          finalContent = finalContent.replace(oldLink, newLink)
        }
      })

      setState(s => ({
        ...s,
        appState: 'RESULT',
        resultText: finalContent,
        newLinks: freshNewLinks,
        isLoading: false
      }))
    }, 800)
  }

  const reset = () => {
    setState({
      appState: 'INPUT_TEXT',
      error: null,
      extractedLinks: [],
      newLinks: [],
      resultText: '',
      isLoading: false
    })
    setSourceText('')
  }

  const clearError = () => {
    setState(s => ({ ...s, error: null }))
  }

  return {
    state,
    processInputText,
    processNewLinks,
    reset,
    clearError
  }
}
