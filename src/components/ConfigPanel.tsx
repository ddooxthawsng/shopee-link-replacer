import { useState } from 'react'
import { type AppConfig } from '../lib/settings'
import { type ThemeId, saveTheme } from '../lib/theme'

interface ConfigPanelProps {
  config: AppConfig
  onConfigChange: (c: AppConfig) => void
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${on ? 'bg-shopee' : 'bg-muted'}`}
    >
      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-200 ${on ? 'left-6' : 'left-1'}`} />
    </button>
  )
}

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <button
      onClick={onReset}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-dim hover:text-error hover:border-error/30 transition-all active:scale-95"
      title="Bắt đầu lại từ đầu"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
      </svg>
      <span className="text-[10px] font-bold uppercase tracking-wider">Reset</span>
    </button>
  )
}

export function ConfigPanel({ config, onConfigChange }: ConfigPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleThemeChange = (tid: ThemeId) => {
    onConfigChange({ ...config, theme: tid })
    saveTheme(tid)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-ghost flex items-center gap-2 px-3 py-1.5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" />
        </svg>
        <span className="text-xs font-semibold">Cài đặt</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-[280px] glass-panel p-4 z-50 shadow-2xl animate-fade-in origin-top-right border border-border/50">

            <section className="mb-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[10px] font-bold text-ghost uppercase tracking-widest">Chế độ hiển thị</h4>
                  <p className="text-xs font-semibold text-silver mt-1">Dark Mode</p>
                </div>
                <Toggle
                  on={config.theme === 'dark'}
                  onToggle={() => handleThemeChange(config.theme === 'dark' ? 'light' : 'dark')}
                />
              </div>
            </section>

            <section className="mb-5 space-y-4">
              <h4 className="text-[10px] font-bold text-ghost uppercase tracking-widest">Tùy chọn Layout</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-silver">Ghim Link cũ</span>
                  <Toggle on={config.useStickyHeader} onToggle={() => onConfigChange({ ...config, useStickyHeader: !config.useStickyHeader })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-silver">Nút Batch nhỏ</span>
                  <Toggle on={config.compactBatch} onToggle={() => onConfigChange({ ...config, compactBatch: !config.compactBatch })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-silver">Giao diện Thu gọn</span>
                  <Toggle on={config.isCompactApp} onToggle={() => onConfigChange({ ...config, isCompactApp: !config.isCompactApp })} />
                </div>
              </div>
            </section>

            <section className="mb-5">
              <h4 className="text-[10px] font-bold text-ghost uppercase tracking-widest mb-3">Nhập Link Mới</h4>
              <div className="flex bg-void p-1 rounded-xl border border-border/40 gap-1">
                <button
                  onClick={() => onConfigChange({ ...config, inputMode: 'textarea' })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${config.inputMode === 'textarea' ? 'bg-panel shadow-md text-shopee' : 'text-dim'}`}
                >
                  Tự do
                </button>
                <button
                  onClick={() => onConfigChange({ ...config, inputMode: 'batch' })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${config.inputMode === 'batch' ? 'bg-panel shadow-md text-shopee' : 'text-dim'}`}
                >
                  Theo Batch
                </button>
              </div>

              {config.inputMode === 'batch' && (
                <div className="mt-4 p-3 bg-surface/50 rounded-xl border border-border/40 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-silver">Chỉ dùng nút Paste</p>
                    <p className="text-[10px] text-dim font-light">Ẩn ô nhập để gọn hơn</p>
                  </div>
                  <Toggle on={config.hideSlotInput} onToggle={() => onConfigChange({ ...config, hideSlotInput: !config.hideSlotInput })} />
                </div>
              )}
            </section>

            <section>
              <div className="flex items-center justify-between mb-3 px-1">
                <h4 className="text-[10px] font-bold text-ghost uppercase tracking-widest">Link mỗi Batch</h4>
                <span className="text-xs font-mono font-bold text-shopee">{config.batchSize}</span>
              </div>
              <div className="flex justify-between gap-1.5">
                {[3, 5, 10, 15, 20].map(n => (
                  <button
                    key={n}
                    onClick={() => onConfigChange({ ...config, batchSize: n })}
                    className={`flex-1 aspect-square flex items-center justify-center rounded-lg text-[10px] font-mono font-bold border transition-all ${config.batchSize === n ? 'bg-shopee border-shopee text-white shadow-lg' : 'bg-void border-border text-dim hover:text-silver'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </section>

          </div>
        </>
      )}
    </div>
  )
}
