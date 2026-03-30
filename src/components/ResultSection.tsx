import { useEffect, useRef, useState } from 'react'
import { LinkList } from './LinkList'
import { trackCopyResult } from '../lib/firebase'
import { type AppConfig } from '../lib/settings'
import { ConfigPanel, ResetButton } from './ConfigPanel'

interface ResultSectionProps {
    resultText: string
    newLinks: string[]
    oldLinks: string[]
    onReset: () => void
    config: AppConfig
    onConfigChange: (c: AppConfig) => void
}

function CopyAllButton({ text, label }: { text: string; label: string }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text)
        trackCopyResult()
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
                copied
                    ? 'bg-success-dim border border-success/30 text-success'
                    : 'bg-accent-dim border border-accent/30 text-accent hover:bg-accent/20'
            }`}
        >
            {copied ? (
                <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Đã copy!
                </>
            ) : (
                <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                    {label}
                </>
            )}
        </button>
    )
}

export function ResultSection({ 
    resultText, newLinks, oldLinks, onReset,
    config, onConfigChange,
  }: ResultSectionProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        textareaRef.current?.select()
    }, [])

    return (
        <div className="animate-slide-up space-y-6">
            {/* Header — sticky */}
            <div className={`sticky top-0 z-10 flex items-center justify-between flex-wrap gap-3
        bg-panel/95 backdrop-blur-sm border-b border-border
        -mx-5 sm:-mx-8 px-5 sm:px-8 ${config.isCompactApp ? 'py-2' : 'py-3'} -mt-5 sm:-mt-8 mb-2`}>
                <div className="flex items-center gap-3">
                    {!config.isCompactApp && <span className="badge bg-success-dim text-success border border-success/20">XONG ✓</span>}
                    <div>
                        <h2 className={`text-snow font-semibold ${config.isCompactApp ? 'text-sm' : 'text-base'} leading-none`}>Kết quả</h2>
                        {!config.isCompactApp && (
                            <p className="text-dim text-xs mt-1 font-mono">
                                Đã thay thế {newLinks.length} link thành công
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={onReset} className="btn-primary flex items-center gap-2 text-sm px-3 py-1.5">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                        </svg>
                        {config.isCompactApp ? "Reset" : "Reset App"}
                    </button>
                    {!config.isCompactApp && <ResetButton onReset={onReset} />}
                    <ConfigPanel config={config} onConfigChange={onConfigChange} />
                </div>
            </div>

            {/* Stats */}
            <div className={`grid grid-cols-3 gap-3 ${config.isCompactApp ? 'hidden' : ''}`}>
                {[
                    { label: 'Link đã thay', value: newLinks.length, color: 'text-success' },
                    { label: 'Ký tự kết quả', value: resultText.length.toLocaleString(), color: 'text-accent' },
                    { label: 'Trạng thái', value: '100%', color: 'text-shopee' },
                ].map((stat) => (
                    <div key={stat.label} className="glass-panel p-3 text-center">
                        <div className={`font-mono font-bold text-xl ${stat.color}`}>{stat.value}</div>
                        <div className="text-dim text-xs mt-0.5">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Result textarea — single source of truth, click to select all */}
            <div className="glass-panel overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <div className="flex items-center gap-2">
                        <span className="text-ghost text-xs font-mono uppercase tracking-wider">Văn bản kết quả</span>
                        {!config.isCompactApp && <span className="text-muted text-xs font-mono">· click để select all</span>}
                    </div>
                    <CopyAllButton text={resultText} label={config.isCompactApp ? "Copy" : "Copy toàn bộ"} />
                </div>
                <textarea
                    ref={textareaRef}
                    readOnly
                    value={resultText}
                    rows={config.isCompactApp ? 6 : 10}
                    onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                    className="w-full bg-void px-4 py-3 text-silver text-xs font-mono leading-relaxed
            focus:outline-none cursor-pointer resize-none"
                />
            </div>

            {/* Link comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 landscape:grid-cols-2 gap-4">
                <div className="glass-panel p-4">
                    <LinkList links={oldLinks} title="Link cũ" badge="before" variant="old" compact />
                </div>
                <div className="glass-panel p-4">
                    <LinkList links={newLinks} title="Link mới" badge="after" variant="new" compact />
                </div>
            </div>
        </div>
    )
}