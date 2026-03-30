import { useRef, useState, useEffect, useMemo } from 'react'
import { LinkList } from './LinkList'
import { parseNewLinks } from '../hooks/useShopeeLinkProcessor'
import { type AppConfig } from '../lib/settings'
import { ConfigPanel, ResetButton } from './ConfigPanel'

interface ReplaceSectionProps {
  extractedLinks: string[]
  onReplace: (raw: string, auto: boolean) => void
  onBack: () => void
  onReset: () => void
  error: string | null
  isLoading: boolean
  config: AppConfig
  onConfigChange: (c: AppConfig) => void
}

function BatchInputSlot({ index, expected, links, prevLinks, activeIndex, hideInput, onUpdate, onActiveChange }: {
  index: number;
  expected: number;
  links: string[];
  prevLinks?: string[];
  activeIndex: number;
  hideInput?: boolean;
  onUpdate: (links: string[]) => void;
  onActiveChange: (idx: number) => void;
}) {
  const [pastedStatus, setPastedStatus] = useState<'idle' | 'success' | 'warn' | 'duplicate'>('idle')
  const isOpen = activeIndex === index
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen && !hideInput) {
      setTimeout(() => textareaRef.current?.focus(), 50)
    }
  }, [isOpen, hideInput])

  const processNewLinks = (text: string) => {
    if (!text) return
    const extracted = parseNewLinks(text)
    if (extracted.length === 0) return

    if (prevLinks && prevLinks.length > 0 && JSON.stringify(prevLinks) === JSON.stringify(extracted)) {
      setPastedStatus('duplicate')
      setTimeout(() => setPastedStatus('idle'), 3000)
    } else {
      onUpdate(extracted)
      const isCorrectCount = extracted.length === expected
      setPastedStatus(isCorrectCount ? 'success' : 'warn')
      setTimeout(() => setPastedStatus('idle'), 2500)

      if (isCorrectCount) {
        setTimeout(() => {
          onActiveChange(index + 1)
        }, 800)
      }
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    if (hideInput) return
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    processNewLinks(text)
  }

  const handleQuickPaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      processNewLinks(text)
    } catch (err) {
      console.error('Clipboard access denied', err)
      alert('Vui lòng cho phép quyền truy cập Clipboard.')
    }
  }

  const isDone = links.length === expected
  const countColor = isDone ? '#22c55e' : links.length > 0 ? '#ef4444' : 'var(--text-dim)'

  return (
    <div className={`glass-panel mb-2 overflow-hidden transition-all duration-300 border-l-4 ${isOpen ? 'ring-1 ring-accent/30 shadow-md scale-[1.01]' : 'opacity-80'}`}
      style={{ borderLeftColor: links.length > 0 ? (isDone ? '#22c55e' : '#ef4444') : (isOpen ? 'var(--text-ghost)' : 'var(--border)') }}>

      <div
        onClick={() => onActiveChange(isOpen ? -1 : index)}
        className={`flex items-center justify-between px-3 py-2.5 cursor-pointer transition-colors ${isOpen ? 'bg-surface/80' : 'hover:bg-surface/50'}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border transition-colors ${isDone ? 'bg-success border-success text-white' : (isOpen ? 'bg-accent border-accent text-white' : 'bg-surface border-border text-dim')}`}>
            {isDone ? '✓' : index + 1}
          </div>
          <span className={`text-xs font-bold transition-colors ${isDone ? 'text-success' : (isOpen ? 'text-accent' : 'text-silver')}`}>Batch #{index + 1}</span>
          {isDone && !isOpen && (
            <span className="text-[10px] text-ghost truncate max-w-[120px] font-mono opacity-60">
              {links[0].substring(0, 20)}...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isDone && !isOpen && (
            <button
              onClick={(e) => { e.stopPropagation(); handleQuickPaste(); }}
              className="px-2 py-0.5 rounded bg-shopee text-white text-[9px] font-bold shadow-sm"
            >
              PASTE
            </button>
          )}
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-void border border-border" style={{ color: countColor }}>
            {links.length}/{expected}
          </span>
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-accent' : ''}`}
            style={{ color: !isOpen ? 'var(--text-dim)' : undefined }}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="px-3 pb-3 pt-1 border-t border-border/50 bg-void/30 animate-fade-in text-center">
          {!hideInput && (
            <div className="relative mb-2">
              <textarea
                ref={textareaRef}
                onPaste={handlePaste}
                onChange={(e) => onUpdate(parseNewLinks(e.target.value))}
                value={links.join('\n')}
                placeholder={`Dán ${expected} link vào đây...`}
                rows={Math.min(Math.max(expected, 2), 4)}
                className="w-full bg-void rounded px-3 py-2 text-xs font-mono border border-border focus:border-accent/40 focus:outline-none placeholder:text-muted/50 leading-relaxed"
                spellCheck={false}
              />
            </div>
          )}

          <div className="relative">
            {pastedStatus !== 'idle' && (
              <div className={`flex flex-col items-center justify-center animate-fade-in ${hideInput ? 'py-3' : 'absolute inset-0 bg-panel/90 backdrop-blur-sm'}`}>
                {pastedStatus === 'duplicate' ? (
                  <span className="text-warn text-xs font-bold">⚠ TRÙNG DỮ LIỆU!</span>
                ) : (
                  <span className="text-[11px] font-bold" style={{ color: pastedStatus === 'success' ? '#22c55e' : '#ef4444' }}>
                    {pastedStatus === 'success' ? '✓ Đã nhận!' : `⚠ Nhận được ${links.length} / ${expected} link`}
                  </span>
                )}
              </div>
            )}

            {(pastedStatus === 'idle' || hideInput) && (
              <button
                onClick={handleQuickPaste}
                className={`rounded bg-shopee text-white text-[11px] font-bold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-md ${hideInput ? 'w-full py-3' : 'px-4 py-1.5 mx-auto'}`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></svg>
                {hideInput ? 'Click để dán từ bộ nhớ tạm (Clipboard)' : 'Paste Nhanh'}
              </button>
            )}
          </div>
          {links.length > 0 && !hideInput && <button onClick={() => onUpdate([])} className="text-[9px] text-error hover:underline mt-2 opacity-60">Xóa trắng</button>}
        </div>
      )}
    </div>
  )
}

export function ReplaceSection({
  extractedLinks, onReplace, onBack, onReset, error, isLoading,
  config, onConfigChange,
}: ReplaceSectionProps) {
  const [textareaValue, setTextareaValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const totalBatches = useMemo(() => Math.ceil(extractedLinks.length / config.batchSize), [extractedLinks.length, config.batchSize])
  const [batchLinks, setBatchLinks] = useState<string[][]>([])
  const [activeSlotIndex, setActiveSlotIndex] = useState(0)

  useEffect(() => {
    setBatchLinks(prev => {
      const next = Array(totalBatches).fill([]).map((_, i) => prev[i] || [])
      return next
    })
  }, [totalBatches])

  useEffect(() => { if (config.inputMode === 'textarea') textareaRef.current?.focus() }, [config.inputMode])

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTextareaValue(e.target.value)
  }

  const handleBatchUpdate = (idx: number, links: string[]) => {
    const newBatchLinks = [...batchLinks]
    newBatchLinks[idx] = links
    setBatchLinks(newBatchLinks)
  }

  const allLinksFlat = config.inputMode === 'batch'
    ? batchLinks.flat()
    : parseNewLinks(textareaValue)

  const liveCount = allLinksFlat.length
  const countMatch = liveCount === extractedLinks.length
  const countColor = liveCount === 0 ? 'var(--text-dim)' : countMatch ? '#22c55e' : '#ef4444'

  return (
    <div className="animate-slide-up flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {!config.isCompactApp && <span className="badge bg-accent-dim text-accent border border-accent/20">BƯỚC 02</span>}
          <h2 className={`text-snow font-semibold ${config.isCompactApp ? 'text-sm' : 'text-base'}`}>Nhập link mới</h2>
        </div>
        <div className="flex items-center gap-2">
          {config.isCompactApp && <ResetButton onReset={onReset} />}
          <ConfigPanel config={config} onConfigChange={onConfigChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 items-start">
        <div className={`glass-panel flex flex-col overflow-hidden transition-all duration-300 ${config.compactBatch ? 'h-auto' : 'h-[480px]'} min-h-[140px] max-h-[480px] ${config.useStickyHeader ? "sticky top-[-1px] z-20 shadow-lg sm:top-[-1px]" : ""}`}>
          <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-border bg-panel/95 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-silver">Link cũ</h3>
            <span className="badge bg-shopee-dim text-shopee border border-shopee/20">{extractedLinks.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3">
            <LinkList links={extractedLinks} title="" variant="old" hideHeader batchCopy batchSize={config.batchSize} compactBatch={config.compactBatch} />
          </div>
        </div>

        <div className="flex flex-col">
          {config.inputMode === 'batch' ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-xs font-bold uppercase tracking-widest text-ghost">Paste theo batch</h3>
                <span className="font-mono text-[10px] font-bold" style={{ color: countColor }}>{liveCount}/{extractedLinks.length} TOTAL</span>
              </div>
              <div className="space-y-1">
                {batchLinks.length > 0 && Array.from({ length: totalBatches }).map((_, idx) => (
                  <BatchInputSlot
                    key={`${idx}-${config.batchSize}`}
                    index={idx}
                    expected={(idx === totalBatches - 1) ? extractedLinks.length - (idx * config.batchSize) : config.batchSize}
                    links={batchLinks[idx] || []}
                    prevLinks={idx > 0 ? batchLinks[idx - 1] : undefined}
                    activeIndex={activeSlotIndex}
                    hideInput={config.hideSlotInput}
                    onUpdate={(links) => handleBatchUpdate(idx, links)}
                    onActiveChange={(newIdx) => setActiveSlotIndex(newIdx)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-panel flex flex-col overflow-hidden h-[480px] min-h-[240px]">
              <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-border">
                <h3 className="text-sm font-semibold text-silver">Link mới (Auto-Replace)</h3>
                <span className="font-mono text-xs font-semibold" style={{ color: countColor }}>{liveCount}/{extractedLinks.length}</span>
              </div>
              <textarea
                ref={textareaRef}
                value={textareaValue}
                onChange={handleTextareaChange}
                placeholder={`Dán ${extractedLinks.length} link mới vào đây...`}
                className="w-full h-full px-4 py-3 text-xs font-mono leading-relaxed bg-transparent text-silver focus:outline-none resize-none"
              />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg px-4 py-3 mb-4 bg-error-dim border border-error/20 text-error text-sm animate-fade-in shadow-sm">
          <span className="font-mono">⚠</span><span>{error}</span>
        </div>
      )}

      <div className="mt-8 -mx-4 px-4 pt-3 pb-10 border-t border-border bg-panel/95 backdrop-blur-md sticky bottom-[-16px] items-center gap-3 flex z-20 sm:relative sm:bottom-0 sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-t-0">
        <button onClick={() => onReplace(allLinksFlat.join('\n'), false)} disabled={liveCount === 0 || isLoading} className="btn-primary flex-1 sm:flex-none uppercase tracking-wider">
          {isLoading ? 'Đang xử lý...' : 'Ok'}
        </button>
        <button onClick={onBack} className="btn-ghost flex items-center gap-2 shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6" /></svg>
          Quay lại
        </button>
        {liveCount > 0 && !countMatch && <span className="text-[10px] font-mono ml-auto text-error font-extrabold bg-error-dim/50 px-2 py-1 rounded">SỐ LƯỢNG CHƯA KHỚP</span>}
      </div>
    </div>
  )
}