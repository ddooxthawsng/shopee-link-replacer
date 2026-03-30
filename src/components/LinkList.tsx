import { useState } from 'react'

interface LinkListProps {
    links: string[]
    title: string
    badge?: string
    variant?: 'old' | 'new'
    compact?: boolean
    hideHeader?: boolean
    batchCopy?: boolean
    batchSize?: number
    compactBatch?: boolean
}

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false)
    const handleCopy = async (e: React.MouseEvent) => {
        e.stopPropagation()
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
    }
    return (
        <button onClick={handleCopy} className={`btn-copy ${copied ? 'copied' : ''}`}>
            {copied ? '✓' : 'copy'}
        </button>
    )
}

/* ── COMPACT BATCH: hàng nút nhỏ, mỗi nút = 1 batch ── */
function CompactBatchPanel({ links, batchSize, variant }: { links: string[]; batchSize: number; variant: 'old' | 'new' }) {
    const [copiedBatch, setCopiedBatch] = useState<number>(-1)
    const totalBatches = Math.ceil(links.length / batchSize)
    const accentColor = variant === 'old' ? '#ee4d2d' : '#22c55e'
    const dimBg = variant === 'old' ? 'rgba(238,77,45,0.08)' : 'rgba(34,197,94,0.08)'

    const handleCopy = async (batchIdx: number) => {
        const start = batchIdx * batchSize
        const chunk = links.slice(start, start + batchSize)
        await navigator.clipboard.writeText(chunk.join('\n'))
        setCopiedBatch(batchIdx)
    }

    const donePct = copiedBatch === -1 ? 0 : Math.min(100, ((copiedBatch + 1) * batchSize / links.length) * 100)

    return (
        <div>
            {/* Progress bar + count */}
            {links.length > batchSize && (
                <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: accentColor }} />
                    </div>
                    <span className="font-mono text-xs font-semibold" style={{ color: accentColor }}>
            {copiedBatch === -1 ? 0 : Math.min((copiedBatch + 1) * batchSize, links.length)}/{links.length}
          </span>
                </div>
            )}

            {/* Compact buttons row — wrap */}
            <div className="flex flex-wrap gap-2">
                {Array.from({ length: totalBatches }).map((_, idx) => {
                    const start = idx * batchSize
                    const end = Math.min(start + batchSize, links.length)
                    const isCopied = copiedBatch >= idx
                    const isNext = copiedBatch === idx - 1 || (idx === 0 && copiedBatch === -1)

                    return (
                        <button
                            key={idx}
                            onClick={() => handleCopy(idx)}
                            disabled={!isNext && !isCopied}
                            title={`Copy link #${start + 1}–#${end}`}
                            className="font-mono text-[11px] px-2.5 py-1.5 rounded transition-all duration-150 flex items-center gap-1.5 shrink-0"
                            style={{
                                background: isCopied ? 'rgba(34,197,94,0.08)' : isNext ? dimBg : 'var(--bg-void)',
                                border: `1px solid ${isCopied ? 'rgba(34,197,94,0.3)' : isNext ? accentColor : 'var(--border)'}`,
                                color: isCopied ? '#22c55e' : isNext ? accentColor : 'var(--text-dim)',
                                opacity: !isNext && !isCopied ? 0.35 : 1,
                                cursor: !isNext && !isCopied ? 'not-allowed' : 'pointer',
                                boxShadow: isNext && !isCopied ? `0 0 0 1px ${accentColor}20` : 'none',
                            }}
                        >
                            {isCopied ? (
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3">
                                    <path d="M20 6 9 17l-5-5" />
                                </svg>
                            ) : (
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                </svg>
                            )}
                            #{start + 1}–#{end}
                        </button>
                    )
                })}
            </div>

            {/* Done / Reset */}
            {copiedBatch >= 0 && copiedBatch < totalBatches - 1 && (
                <p className="mt-2 text-xs font-mono animate-fade-in" style={{ color: 'var(--text-dim)' }}>
                    Tiếp theo: #{(copiedBatch + 1) * batchSize + 1}–#{Math.min((copiedBatch + 2) * batchSize, links.length)} ·{' '}
                    <button onClick={() => setCopiedBatch(-1)} className="underline hover:opacity-80">reset</button>
                </p>
            )}
            {copiedBatch === totalBatches - 1 && (
                <p className="mt-2 text-xs font-mono font-semibold animate-fade-in flex items-center gap-1" style={{ color: accentColor }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6 9 17l-5-5" /></svg>
                    Đã copy toàn bộ {links.length} link ·{' '}
                    <button onClick={() => setCopiedBatch(-1)} className="underline font-normal hover:opacity-80" style={{ color: 'var(--text-dim)' }}>reset</button>
                </p>
            )}
        </div>
    )
}

/* ── FULL BATCH: card mở rộng cho từng batch ── */
function FullBatchPanel({ links, batchSize, variant }: { links: string[]; batchSize: number; variant: 'old' | 'new' }) {
    const [copiedBatch, setCopiedBatch] = useState<number>(-1)
    const totalBatches = Math.ceil(links.length / batchSize)
    const accentColor = variant === 'old' ? '#ee4d2d' : '#22c55e'
    const dimBg = variant === 'old' ? 'rgba(238,77,45,0.06)' : 'rgba(34,197,94,0.06)'
    const dimBorder = variant === 'old' ? 'rgba(238,77,45,0.18)' : 'rgba(34,197,94,0.18)'

    const handleCopy = async (batchIdx: number) => {
        const start = batchIdx * batchSize
        const chunk = links.slice(start, start + batchSize)
        await navigator.clipboard.writeText(chunk.join('\n'))
        setCopiedBatch(batchIdx)
    }

    const donePct = copiedBatch === -1 ? 0 : Math.min(100, ((copiedBatch + 1) * batchSize / links.length) * 100)

    return (
        <div className="space-y-2">
            {links.length > batchSize && (
                <div className="flex items-center gap-2 mb-3">
                    <span className="font-mono text-xs" style={{ color: 'var(--text-dim)' }}>Tiến độ:</span>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: accentColor }} />
                    </div>
                    <span className="font-mono text-xs font-semibold" style={{ color: accentColor }}>
            {copiedBatch === -1 ? 0 : Math.min((copiedBatch + 1) * batchSize, links.length)}/{links.length}
          </span>
                </div>
            )}

            {Array.from({ length: totalBatches }).map((_, batchIdx) => {
                const start = batchIdx * batchSize
                const end = Math.min(start + batchSize, links.length)
                const batchLinks = links.slice(start, end)
                const isCopied = copiedBatch >= batchIdx
                const isNext = copiedBatch === batchIdx - 1 || (batchIdx === 0 && copiedBatch === -1)

                return (
                    <div key={batchIdx} className="rounded-lg overflow-hidden transition-all duration-200"
                         style={{
                             background: isCopied ? dimBg : isNext ? dimBg : 'var(--bg-void)',
                             border: `1px solid ${isCopied || isNext ? dimBorder : 'var(--border)'}`,
                             boxShadow: isNext && !isCopied ? `0 0 0 1px ${accentColor}25` : 'none',
                             opacity: !isNext && !isCopied ? 0.4 : 1,
                         }}>
                        <div className="flex items-center justify-between px-3 py-2" style={{ borderBottom: `1px solid ${dimBorder}` }}>
                            <div className="flex items-center gap-2">
                                {isCopied
                                    ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2.5"><path d="M20 6 9 17l-5-5" /></svg>
                                    : null}
                                <span className="font-mono text-xs" style={{ color: isCopied ? accentColor : 'var(--text-dim)' }}>
                  {isCopied ? 'Đã copy' : `Batch ${batchIdx + 1}`}
                </span>
                                <span className="font-mono text-xs" style={{ color: 'var(--text-dim)' }}>#{start + 1}–#{end}</span>
                            </div>
                            <button
                                onClick={() => handleCopy(batchIdx)}
                                disabled={!isNext && !isCopied}
                                className="btn-copy flex items-center gap-1.5"
                                style={isCopied ? { borderColor: 'rgba(34,197,94,0.4)', color: '#22c55e', background: 'rgba(34,197,94,0.05)' } : isNext ? { borderColor: `${accentColor}60`, color: accentColor } : {}}
                            >
                                {isCopied ? '✓ copied' : `copy ${batchLinks.length} link`}
                            </button>
                        </div>
                        <div className="px-3 py-1.5 space-y-1">
                            {batchLinks.map((link, i) => (
                                <div key={i} className="flex items-center gap-2">
                  <span className="font-mono text-xs w-5 text-right shrink-0 font-semibold" style={{ color: isCopied ? `${accentColor}60` : 'var(--text-dim)' }}>
                    {start + i + 1}
                  </span>
                                    <span className="flex-1 font-mono text-xs" style={{ color: isCopied ? `${accentColor}80` : 'var(--text-ghost)', wordBreak: 'break-all' }}>
                    {link}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            })}

            {copiedBatch >= 0 && copiedBatch < totalBatches - 1 && (
                <p className="text-xs font-mono text-center pt-1 animate-fade-in" style={{ color: 'var(--text-dim)' }}>
                    ↑ Copy batch tiếp theo ·{' '}
                    <button onClick={() => setCopiedBatch(-1)} className="underline hover:opacity-80">reset</button>
                </p>
            )}
            {copiedBatch === totalBatches - 1 && (
                <p className="text-xs font-mono text-center pt-1 font-semibold animate-fade-in" style={{ color: accentColor }}>
                    ✓ Đã copy toàn bộ {links.length} link! ·{' '}
                    <button onClick={() => setCopiedBatch(-1)} className="underline font-normal" style={{ color: 'var(--text-dim)' }}>reset</button>
                </p>
            )}
        </div>
    )
}

export function LinkList({
                             links, title, badge, variant = 'old',
                             compact = false, hideHeader = false,
                             batchCopy = false, batchSize = 5, compactBatch = false,
                         }: LinkListProps) {
    const [showAll, setShowAll] = useState(false)
    const PREVIEW_COUNT = 5
    const displayed = showAll ? links : links.slice(0, PREVIEW_COUNT)
    const hasMore = links.length > PREVIEW_COUNT
    const accentColor = variant === 'old' ? '#ee4d2d' : '#22c55e'

    if (batchCopy) {
        return (
            <div>
                {!hideHeader && (
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-silver)' }}>{title}</h3>
                            {badge && <span className={`badge ${variant === 'old' ? 'bg-shopee-dim text-shopee border border-shopee/20' : 'bg-success-dim text-success border border-success/20'}`}>{badge}</span>}
                        </div>
                        <span className="font-mono text-xs" style={{ color: 'var(--text-dim)' }}>{links.length} link</span>
                    </div>
                )}
                {compactBatch
                    ? <CompactBatchPanel links={links} batchSize={batchSize} variant={variant} />
                    : <FullBatchPanel links={links} batchSize={batchSize} variant={variant} />
                }
            </div>
        )
    }

    return (
        <div>
            {!hideHeader && (
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-silver)' }}>{title}</h3>
                        {badge && <span className={`badge ${variant === 'old' ? 'bg-shopee-dim text-shopee border border-shopee/20' : 'bg-success-dim text-success border border-success/20'}`}>{badge}</span>}
                    </div>
                    <span className="font-mono text-xs" style={{ color: 'var(--text-dim)' }}>{links.length} link</span>
                </div>
            )}
            <div className={`space-y-1.5 ${compact ? '' : ''}`}>
                {displayed.map((link, i) => (
                    <div key={i} className="flex items-center gap-2 group p-2 rounded-md transition-colors duration-100"
                         style={{ ':hover': { background: 'var(--bg-surface)' } } as React.CSSProperties}
                         onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                         onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                        <span className="font-mono text-xs w-6 text-right shrink-0 font-semibold" style={{ color: `${accentColor}80` }}>{i + 1}</span>
                        <span className="flex-1 font-mono text-xs" style={{ color: accentColor, wordBreak: 'break-all' }}>{link}</span>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-100 shrink-0">
                            <CopyButton text={link} />
                        </div>
                    </div>
                ))}
            </div>
            {hasMore && (
                <button onClick={() => setShowAll(!showAll)} className="mt-2 text-xs font-mono flex items-center gap-1 hover:opacity-80 transition-opacity" style={{ color: 'var(--text-dim)' }}>
                    {showAll ? <>▲ Thu gọn</> : <>▼ Xem thêm {links.length - PREVIEW_COUNT} link</>}
                </button>
            )}
        </div>
    )
}