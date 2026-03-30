import React, { useRef, useState } from 'react'
import { type AppConfig } from '../lib/settings'
import { ConfigPanel, ResetButton } from './ConfigPanel'

interface InputSectionProps {
  onTextChange: (text: string) => void
  onExtract: (text: string) => void
  onReset: () => void
  error: string | null
  isLoading: boolean
  config: AppConfig
  onConfigChange: (c: AppConfig) => void
}

export function InputSection({ 
    onTextChange, onExtract, onReset, error, isLoading,
    config, onConfigChange,
  }: InputSectionProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value
    setValue(text)
    onTextChange(text)
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text')
    const combined = value + pasted
    // Auto trigger after paste
    setTimeout(() => onExtract(combined), 50)
  }

  const handleExtract = () => {
    onExtract(value)
  }

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {!config.isCompactApp && (
            <div className="flex items-center gap-2">
              <span className="badge bg-shopee-dim text-shopee border border-shopee/20">BƯỚC 01</span>
            </div>
          )}
          <div>
            <h2 className={`text-snow font-semibold ${config.isCompactApp ? 'text-sm' : 'text-base'} leading-none`}>Nhập văn bản nguồn</h2>
            {!config.isCompactApp && <p className="text-dim text-xs mt-1 font-mono">Paste text chứa link Shopee → tự động detect</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {config.isCompactApp && <ResetButton onReset={onReset} />}
          <ConfigPanel config={config} onConfigChange={onConfigChange} />
        </div>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onPaste={handlePaste}
          placeholder={`Paste văn bản chứa link Shopee vào đây...\n\nVí dụ:\n  Sản phẩm này https://shopee.vn/product-i.123.456\n  Hoặc link rút gọn https://shp.ee/abcdef`}
          rows={config.isCompactApp ? 6 : 10}
          className="w-full bg-surface border border-border rounded-lg p-4 text-silver text-sm font-mono leading-relaxed
            focus:outline-none focus:border-shopee/50 focus:ring-1 focus:ring-shopee/20
            placeholder:text-muted placeholder:font-mono placeholder:text-xs
            transition-all duration-200"
          spellCheck={false}
          autoFocus
        />

        {/* Loading bar */}
        {isLoading && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-lg overflow-hidden">
            <div className="h-full bg-shopee animate-scan w-1/4" />
          </div>
        )}

        {/* Char count */}
        {value.length > 0 && (
          <div className="absolute bottom-3 right-3 font-mono text-xs text-muted">
            {value.length.toLocaleString()} ký tự
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-3 flex items-start gap-2 bg-error-dim border border-error/20 rounded-lg px-4 py-3 animate-fade-in">
          <span className="text-error text-sm font-mono">⚠</span>
          <span className="text-error text-sm">{error}</span>
        </div>
      )}

      {/* Manual Extract Button */}
      <div className="mt-6 -mx-4 px-4 pt-3 pb-10 border-t border-border bg-panel/95 backdrop-blur-md sticky bottom-[-16px] items-center gap-3 flex z-20 sm:relative sm:bottom-0 sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-t-0">
        <button
          onClick={handleExtract}
          disabled={!value.trim() || isLoading}
          className="btn-primary flex-1 sm:flex-none disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Đang quét...
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              Extract Links
            </>
          )}
        </button>

        {!config.isCompactApp && <span className="text-muted text-xs font-mono">hoặc paste để auto-detect</span>}
      </div>

      {/* Supported formats */}
      {!config.isCompactApp && (
        <div className="mt-5 p-3 bg-panel rounded-lg border border-border">
          <p className="text-dim text-xs font-mono mb-2 uppercase tracking-wider">Hỗ trợ định dạng</p>
          <div className="flex flex-wrap gap-2">
            {['shopee.vn/...', 'shopee.com/...', 'shp.ee/...', 's.shopee.vn/...', 'shope.ee/...'].map(
              (fmt) => (
                <span key={fmt} className="font-mono text-xs bg-void border border-border rounded px-2 py-1 text-ghost">
                  {fmt}
                </span>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}
