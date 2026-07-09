import { useState, useRef, useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Sparkles, Send, Copy, Check, Clock, Mic, MicOff, History,
  BarChart2, Table2, Code2, MessageSquare, Zap,
  RotateCcw, TrendingUp, X
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Cell
} from 'recharts'
import { cn } from '@/utils'
import { Button } from '@/components/ui/Button'
import { useRunQuery } from '@/hooks/useApi'

// ── SQL Syntax Highlighter ──────────────────────────────────────────────────
const KEYWORDS = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|ON|GROUP BY|ORDER BY|HAVING|LIMIT|AS|AND|OR|NOT|IN|IS|NULL|COUNT|SUM|AVG|MAX|MIN|DISTINCT|DESC|ASC|WITH|UNION|INSERT|UPDATE|DELETE|TOP|BY)\b/gi
const STRINGS = /(\'[^\']*\'|\"[^\"]*\")/g
const NUMBERS = /\b(\d+(\.\d+)?)\b/g
const COMMENTS = /(--[^\n]*)/g

function SqlHighlight({ code }) {
  const html = code
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(COMMENTS, '<span style="color:#6a9955">$1</span>')
    .replace(STRINGS, '<span style="color:#ce9178">$1</span>')
    .replace(KEYWORDS, '<span style="color:#569cd6;font-weight:600">$&</span>')
    .replace(NUMBERS, '<span style="color:#b5cea8">$1</span>')
  return (
    <pre className="text-[13px] leading-relaxed font-mono text-[#d4d4d4] whitespace-pre-wrap break-all"
      dangerouslySetInnerHTML={{ __html: html }} />
  )
}



const SUGGESTED = [
  { label: 'Top 5 buyers by revenue', icon: TrendingUp, color: 'text-[#4f46e5]', bg: 'bg-[#eef2ff]' },
  { label: 'Revenue trend last 6 months', icon: BarChart2, color: 'text-[#16a34a]', bg: 'bg-[#f0fdf4]' },
  { label: 'Show all orders from Zara in Q2 2024', icon: Table2, color: 'text-[#0891b2]', bg: 'bg-[#ecfeff]' },
  { label: 'Which orders are at risk of delay?', icon: Zap, color: 'text-[#d97706]', bg: 'bg-[#fffbeb]' },
]

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b']

function fmt(v) {
  if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`
  if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`
  return `$${v}`
}

// ── Streaming Text ──────────────────────────────────────────────────────────
function StreamingText({ text, onDone }) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    setDisplayed('')
    let i = 0
    const id = setInterval(() => {
      i += 3
      setDisplayed(text.slice(0, i))
      if (i >= text.length) { clearInterval(id); onDone?.() }
    }, 16)
    return () => clearInterval(id)
  }, [text])
  return <span>{displayed}<span className="inline-block w-0.5 h-3.5 bg-[#6366f1] ml-0.5 animate-pulse" /></span>
}

// ── Result Panels ───────────────────────────────────────────────────────────
function Panel({ icon: Icon, title, color = '#6366f1', children, action }) {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-[0_1px_4px_0_rgb(0_0_0/0.06)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#f3f4f6]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${color}18` }}>
            <Icon size={13} style={{ color }} />
          </div>
          <span className="text-xs font-semibold text-[#0f172a]">{title}</span>
        </div>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback(() => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [text])
  return (
    <button onClick={copy} className="flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md bg-[#f8f9fa] border border-[#e5e7eb] text-[#64748b] hover:text-[#4f46e5] hover:border-[#4f46e5]/30 transition-all">
      {copied ? <><Check size={10} className="text-[#16a34a]" />Copied</> : <><Copy size={10} />Copy SQL</>}
    </button>
  )
}

function ResultChart({ chart }) {
  if (!chart) return null
  const chartData = Array.isArray(chart.data) ? chart.data : []
  const common = { data: chartData }
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        {chart.type === 'line' ? (
          <LineChart {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => [fmt(v), 'Revenue']} contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
            <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
          </LineChart>
        ) : (
          <BarChart {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => [fmt(v), 'Value']} contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function AIQuery() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [streaming, setStreaming] = useState(false)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [listening, setListening] = useState(false)
  const [streamDone, setStreamDone] = useState(false)
  const inputRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  const { mutate, isPending: loading, isError, error } = useRunQuery()

  const runQuery = useCallback((q) => {
    const query = q || input.trim()
    if (!query || loading) return
    setInput('')
    setResult(null)
    setStreamDone(false)
    mutate({ question: query }, {
      onSuccess: (data) => {
        setHistory(prev => [{ query, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), ...data }, ...prev.slice(0, 9)])
        setResult({ query, ...data })
        setStreaming(true)
      },
    })
  }, [input, loading, mutate])

  useEffect(() => {
    if (location.state?.query) {
      const q = location.state.query
      // Clear navigation state in React Router memory to break the render loop
      navigate(location.pathname, { replace: true, state: {} })
      setInput(q)
      runQuery(q)
    }
  }, [location.state, location.pathname, navigate, runQuery])

  const toggleMic = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setInput('Top 5 buyers by revenue')
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.onresult = (e) => setInput(e.results[0][0].transcript)
    rec.onend = () => setListening(false)
    setListening(true)
    rec.start()
  }, [])

  return (
    <div className="flex h-[calc(100vh-88px)] gap-4">
      {/* History Sidebar */}
      {showHistory && (
        <div className="w-64 shrink-0 bg-white border border-[#e5e7eb] rounded-xl shadow-[0_1px_4px_0_rgb(0_0_0/0.06)] flex flex-col overflow-hidden fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#f3f4f6]">
            <span className="text-xs font-semibold text-[#0f172a] flex items-center gap-1.5"><History size={12} />Query History</span>
            <button onClick={() => setShowHistory(false)} className="text-[#94a3b8] hover:text-[#64748b]"><X size={13} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {history.length === 0 && <p className="text-xs text-[#94a3b8] text-center mt-6">No history yet</p>}
            {history.map((h, i) => (
              <button key={i} onClick={() => runQuery(h.query)}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#f8f9fa] transition-colors group">
                <p className="text-xs font-medium text-[#0f172a] truncate group-hover:text-[#4f46e5]">{h.query}</p>
                <p className="text-[10px] text-[#94a3b8] mt-0.5">{h.time}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] font-semibold text-[#0f172a] tracking-tight leading-none">AI Query</h1>
            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#eef2ff] text-[#4f46e5] border border-[#c7d2fe]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4f46e5] animate-pulse" />WFX Model v2.1
            </span>
          </div>
          <div className="flex items-center gap-2">
            {result && <Button variant="ghost" size="sm" onClick={() => { setResult(null); setHistory([]) }}><RotateCcw size={12} />Reset</Button>}
            <Button variant={showHistory ? 'primary' : 'secondary'} size="sm" onClick={() => setShowHistory(v => !v)}>
              <History size={12} />History {history.length > 0 && `(${history.length})`}
            </Button>
          </div>
        </div>

        {/* Query Input */}
        <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-[0_1px_4px_0_rgb(0_0_0/0.06)] p-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Sparkles size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6366f1] pointer-events-none" />
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && runQuery()}
                placeholder="Ask anything — e.g. Top 5 buyers by revenue, Revenue trend last 6 months…"
                className="h-11 w-full rounded-lg border border-[#e5e7eb] bg-[#fafafa] pl-10 pr-4 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10 focus:bg-white transition-all"
              />
            </div>
            <button onClick={toggleMic}
              className={cn('w-11 h-11 rounded-lg border flex items-center justify-center transition-all shrink-0',
                listening ? 'bg-red-50 border-red-300 text-red-500 animate-pulse' : 'border-[#e5e7eb] text-[#64748b] hover:border-[#4f46e5]/40 hover:text-[#4f46e5] hover:bg-[#eef2ff]')}>
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
            <Button onClick={() => runQuery()} disabled={!input.trim() || loading} size="md"
              className="h-11 bg-gradient-to-r from-[#4f46e5] to-[#6366f1] hover:from-[#4338ca] hover:to-[#4f46e5] border-0 px-5">
              {loading ? <span className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-white skeleton-pulse" style={{ animationDelay: `${i*0.18}s` }} />)}</span>
                : <><Send size={13} />Run</>}
            </Button>
          </div>

          {/* Suggested Prompts */}
          {!result && !loading && (
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTED.map(s => (
                <button key={s.label} onClick={() => runQuery(s.label)}
                  className={cn('inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-[#e5e7eb] text-[#64748b] hover:border-[#4f46e5]/30 hover:text-[#4f46e5] hover:bg-[#eef2ff]/60 transition-all', s.bg)}>
                  <s.icon size={11} className={s.color} />{s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error state */}
        {isError && !loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-2 max-w-sm">
              <p className="text-sm font-medium text-[#dc2626]">Query failed</p>
              <p className="text-sm text-[#374151]">
                {error?.response?.data?.detail ?? error?.message ?? 'Could not connect to the AI backend.'}
              </p>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-2 gap-4 fade-in">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white border border-[#e5e7eb] rounded-xl p-4 space-y-2">
                <div className="h-3 w-24 rounded shimmer" />
                <div className="h-3 w-full rounded shimmer" />
                <div className="h-3 w-3/4 rounded shimmer" />
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="flex-1 overflow-y-auto space-y-4 fade-in">
            {/* Meta bar */}
            <div className="flex items-center gap-4 px-1">
              <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                <div className={cn('w-2 h-2 rounded-full', result.confidence >= 90 ? 'bg-[#16a34a]' : result.confidence >= 75 ? 'bg-[#d97706]' : 'bg-[#dc2626]')} />
                <span className="font-medium">{result.confidence}% confidence</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                <Clock size={11} />{result.exec_time_ms}ms
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                <Zap size={11} className="text-[#6366f1]" />WFX Model v2.1
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Panel 1 — Question */}
              <Panel icon={MessageSquare} title="Your Question" color="#6366f1">
                <p className="text-sm font-medium text-[#0f172a] leading-relaxed">{result.query}</p>
                <p className="text-xs text-[#94a3b8] mt-2">Interpreted as a data analytics query across your ERP dataset.</p>
              </Panel>

              {/* Panel 2 — SQL */}
              <Panel icon={Code2} title="Generated SQL" color="#0891b2"
                action={<CopyButton text={result.sql} />}>
                <div className="bg-[#1e1e1e] rounded-lg p-3 overflow-x-auto">
                  <SqlHighlight code={result.sql} />
                </div>
              </Panel>

              {/* Panel 3 — Table */}
              <Panel icon={Table2} title="Query Results" color="#16a34a">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#f3f4f6]">
                        {result.columns.map(c => (
                          <th key={c} className="text-left py-2 pr-4 font-semibold text-[#64748b] whitespace-nowrap">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, i) => (
                        <tr key={i} className="border-b border-[#f9fafb] hover:bg-[#fafafa] transition-colors">
                          {row.map((cell, j) => (
                            <td key={j} className="py-2 pr-4 text-[#0f172a] whitespace-nowrap">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              {/* Panel 4 — AI Explanation */}
              <Panel icon={Sparkles} title="AI Explanation" color="#7c3aed">
                <p className="text-sm text-[#374151] leading-relaxed">
                  {streaming && !streamDone
                    ? <StreamingText text={result.explanation} onDone={() => { setStreaming(false); setStreamDone(true) }} />
                    : result.explanation}
                </p>
              </Panel>
            </div>

            {/* Chart */}
            {result.chart && (
              <Panel icon={BarChart2} title={`${result.chart.type === 'line' ? 'Trend' : 'Revenue'} Chart`} color="#f59e0b">
                <ResultChart chart={result.chart} />
              </Panel>
            )}
          </div>
        )}

        {/* Empty state */}
        {!result && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] flex items-center justify-center shadow-lg">
              <Sparkles size={24} className="text-white" />
            </div>
            <div>
              <p className="text-base font-semibold text-[#0f172a]">Ask your ERP anything</p>
              <p className="text-sm text-[#94a3b8] mt-1">Type a question or pick a suggested prompt above</p>
            </div>
            <div className="flex items-center gap-2 mt-2">
              {[['Orders', '#4f46e5'], ['Buyers', '#0891b2'], ['Finance', '#16a34a'], ['Suppliers', '#7c3aed']].map(([l, c]) => (
                <span key={l} className="text-[11px] px-2.5 py-1 rounded-full border font-medium" style={{ color: c, borderColor: `${c}30`, background: `${c}0d` }}>{l}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
