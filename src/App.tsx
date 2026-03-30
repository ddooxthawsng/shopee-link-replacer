import {useState} from 'react'
import {type AppConfig, loadStoredConfig, saveStoredConfig} from './lib/settings'
import {useShopeeLinkProcessor} from './hooks/useShopeeLinkProcessor'
import {InputSection} from './components/InputSection'
import {ReplaceSection} from './components/ReplaceSection'
import {ResultSection} from './components/ResultSection'

function StepIndicator({current}: { current: 'INPUT_TEXT' | 'WAIT_NEW_LINKS' | 'RESULT' }) {
    const steps = [
        {id: 'INPUT_TEXT', label: '01', desc: 'Nhập text'},
        {id: 'WAIT_NEW_LINKS', label: '02', desc: 'Link mới'},
        {id: 'RESULT', label: '03', desc: 'Kết quả'},
    ]

    const currentIdx = steps.findIndex((s) => s.id === current)

    return (
        <div className="flex items-center gap-1 mb-4 sm:mb-8">
            {steps.map((step, i) => {
                const done = i < currentIdx
                const active = step.id === current

                return (
                    <div key={step.id} className="flex items-center">
                        <div className="flex items-center gap-2">
                            <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                                    done
                                        ? 'bg-success text-void'
                                        : active
                                            ? 'bg-shopee text-white ring-2 ring-shopee/30'
                                            : 'bg-muted text-dim'
                                }`}
                            >
                                {done ? '✓' : step.label}
                            </div>
                            <span
                                className={`text-xs font-mono hidden sm:block transition-colors duration-300 ${
                                    active ? 'text-silver' : done ? 'text-ghost' : 'text-muted'
                                }`}
                            >
                {step.desc}
              </span>
                        </div>
                        {i < steps.length - 1 && (
                            <div
                                className={`mx-3 h-px w-8 sm:w-16 transition-all duration-500 ${
                                    done ? 'bg-success/50' : 'bg-border'
                                }`}
                            />
                        )}
                    </div>
                )
            })}
        </div>
    )
}

export default function App() {
    const {state, processInputText, processNewLinks, reset, clearError} =
        useShopeeLinkProcessor()

    const [config, setConfig] = useState<AppConfig>(loadStoredConfig)

    const handleConfigChange = (newConfig: AppConfig) => {
        setConfig(newConfig)
        saveStoredConfig(newConfig)
    }

    const handleTextChange = (_text: string) => {
        if (state.error) clearError()
    }

    return (
        <div className="min-h-screen bg-void">
            {/* Ambient background */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div
                    className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-5"
                    style={{background: 'radial-gradient(circle, #ee4d2d, transparent 70%)'}}
                />
                <div
                    className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-5"
                    style={{background: 'radial-gradient(circle, #6366f1, transparent 70%)'}}
                />
                {/* Grid pattern */}
                <div
                    className="absolute inset-0 opacity-[0.02]"
                    style={{
                        backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
                        backgroundSize: '48px 48px',
                    }}
                />
            </div>

            <div
                className={`relative max-w-5xl mx-auto px-3 ${config.isCompactApp ? 'py-3 sm:py-5' : 'py-3 sm:py-10'} sm:px-6 lg:px-8 transition-all duration-300`}>
                {/* Header */}
                {!config.isCompactApp && (
                    <header className="mb-4 sm:mb-10">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div
                                        className="w-8 h-8 rounded-lg bg-shopee flex items-center justify-center text-white font-bold text-sm">
                                        🔗
                                    </div>
                                    <span className="font-mono text-xs text-dim uppercase tracking-widest">
                  shopee / link-replacer
                </span>
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-snow tracking-tight">
                                    Shopee Link Replacer
                                </h1>
                                <p className="text-ghost text-sm mt-1 font-light">
                                    Extract & replace Shopee links theo thứ tự — hỗ trợ link đầy đủ và rút gọn
                                </p>
                            </div>

                            {state.appState !== 'INPUT_TEXT' && (
                                <button
                                    onClick={reset}
                                    className="btn-ghost text-xs flex items-center gap-1.5 shrink-0"
                                >
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                         strokeWidth="2">
                                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                                        <path d="M3 3v5h5"/>
                                    </svg>
                                    Reset
                                </button>
                            )}
                        </div>
                    </header>
                )}

                {/* Step indicator */}
                {!config.isCompactApp && <StepIndicator current={state.appState}/>}

                {/* Main content */}
                <main
                    className={`glass-panel ${config.isCompactApp ? 'p-3 sm:p-5' : 'p-4 sm:p-8'} transition-all duration-300`}>
                    {state.appState === 'INPUT_TEXT' && (
                        <InputSection
                            onTextChange={handleTextChange}
                            onExtract={processInputText}
                            onReset={reset}
                            error={state.error}
                            isLoading={state.isLoading}
                            config={config}
                            onConfigChange={handleConfigChange}
                        />
                    )}

                    {state.appState === 'WAIT_NEW_LINKS' && (
                        <ReplaceSection
                            extractedLinks={state.extractedLinks}
                            onReplace={processNewLinks}
                            onBack={reset}
                            onReset={reset}
                            error={state.error}
                            isLoading={state.isLoading}
                            config={config}
                            onConfigChange={handleConfigChange}
                        />
                    )}

                    {state.appState === 'RESULT' && (
                        <ResultSection
                            resultText={state.resultText}
                            newLinks={state.newLinks}
                            oldLinks={state.extractedLinks}
                            onReset={reset}
                            config={config}
                            onConfigChange={handleConfigChange}
                        />
                    )}
                </main>

            </div>
        </div>
    )
}
