import React, { useState, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    brain: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    loader: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    copy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
    bot: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>,
    sparkle: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>,
  };
  return icons[name] || null;
};

// ─── Phase badge ──────────────────────────────────────────────────────────────
const PhaseBadge = ({ phase, status }) => {
  const colors = {
    planning: '#818cf8',
    searching: '#38bdf8',
    analyzing: '#fb923c',
    synthesizing: '#34d399',
    complete: '#34d399',
  };
  const color = colors[phase] || '#94a3b8';
  const isActive = status === 'active';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 10px', borderRadius: 999,
      background: `${color}15`, border: `1px solid ${color}40`,
      color, fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500,
      textTransform: 'uppercase', letterSpacing: '0.05em'
    }}>
      {isActive && <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, animation: 'pulse-glow 1.5s ease infinite' }} />}
      {phase}
    </span>
  );
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ value }) => (
  <div style={{ width: '100%', height: 4, background: '#1f2937', borderRadius: 999, overflow: 'hidden' }}>
    <div style={{
      height: '100%',
      width: `${value}%`,
      background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
      borderRadius: 999,
      transition: 'width 0.5s ease',
      boxShadow: '0 0 12px rgba(56,189,248,0.4)'
    }} />
  </div>
);

// ─── Agent Log Item ───────────────────────────────────────────────────────────
const LogItem = ({ event, index }) => {
  if (!event) return null;
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '8px 0',
      borderBottom: '1px solid #ffffff08',
      animation: 'fadeUp 0.3s ease both',
      animationDelay: `${index * 30}ms`
    }}>
      <PhaseBadge phase={event.phase} status={event.status} />
      <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 }}
        dangerouslySetInnerHTML={{ __html: event.message?.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#f1f5f9">$1</strong>') }} />
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ResearchAgent() {
  const [topic, setTopic] = useState('');
  const [depth, setDepth] = useState('standard');
  const [focusAreas, setFocusAreas] = useState([]);
  const [focusInput, setFocusInput] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [events, setEvents] = useState([]);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState(null);
  const [reportMeta, setReportMeta] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('report');
  const logsRef = useRef(null);
  const chatRef = useRef(null);

  const addFocusArea = () => {
    if (focusInput.trim() && !focusAreas.includes(focusInput.trim())) {
      setFocusAreas(p => [...p, focusInput.trim()]);
      setFocusInput('');
    }
  };

  const startResearch = useCallback(async () => {
    if (!topic.trim()) return;
    setIsResearching(true);
    setEvents([]);
    setProgress(0);
    setReport(null);
    setReportMeta(null);
    setChatMessages([]);

    try {
      const res = await fetch('/research/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, depth, focus_areas: focusAreas })
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(l => l.startsWith('data: '));

        for (const line of lines) {
          try {
            const event = JSON.parse(line.slice(6));
            setProgress(event.progress || 0);
            setEvents(prev => [...prev, event]);

            if (event.phase === 'complete' && event.data?.report) {
              setReport(event.data.report);
              setReportMeta(event.data);
            }

            setTimeout(() => {
              if (logsRef.current) {
                logsRef.current.scrollTop = logsRef.current.scrollHeight;
              }
            }, 50);
          } catch (e) { /* skip */ }
        }
      }
    } catch (err) {
      setEvents(prev => [...prev, {
        phase: 'error', status: 'error',
        message: '⚠️ Connection error. Make sure backend is running on port 8000.',
        progress: 0
      }]);
    }
    setIsResearching(false);
  }, [topic, depth, focusAreas]);

  const sendChat = async () => {
    if (!chatInput.trim() || !report) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatting(true);

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, session_id: 'main', report_context: report })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'assistant', text: data.response }]);
      setTimeout(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, 50);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'assistant', text: 'Error connecting to backend.' }]);
    }
    setIsChatting(false);
  };

  const copyReport = () => {
    navigator.clipboard.writeText(report || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReport = () => {
    const blob = new Blob([report || ''], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `research-${topic.replace(/\s+/g, '-').toLowerCase()}.md`;
    a.click();
  };

  const depthOptions = [
    { value: 'quick', label: 'Quick', desc: '~30 sec', color: '#34d399' },
    { value: 'standard', label: 'Standard', desc: '~1 min', color: '#38bdf8' },
    { value: 'deep', label: 'Deep Dive', desc: '~2 min', color: '#818cf8' },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '0 40px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(8,10,14,0.8)',
        backdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(56,189,248,0.3)'
          }}>
            <Icon name="brain" size={18} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em' }}>
              ResearchAI Agent
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Powered by GPT-4o · Agentic Research
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['planning', 'searching', 'analyzing', 'synthesizing'].map(p => (
            <PhaseBadge key={p} phase={p} status="idle" />
          ))}
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px', display: 'flex', gap: 24 }}>
        {/* Left Panel - Controls */}
        <div style={{ width: 320, flexShrink: 0 }}>
          {/* Input Card */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: 24,
            marginBottom: 16
          }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
              Research Topic
            </div>

            <textarea
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) startResearch(); }}
              placeholder="What would you like to research?&#10;&#10;e.g. 'Impact of AI on software engineering jobs 2024'"
              rows={4}
              style={{
                width: '100%',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                padding: '12px 14px',
                fontSize: 14,
                fontFamily: 'var(--font-body)',
                resize: 'none',
                outline: 'none',
                lineHeight: 1.6,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = '#38bdf840'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />

            {/* Depth selector */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Research Depth
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {depthOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setDepth(opt.value)}
                    style={{
                      flex: 1, padding: '8px 4px', borderRadius: 8, cursor: 'pointer',
                      background: depth === opt.value ? `${opt.color}15` : 'var(--bg-secondary)',
                      border: depth === opt.value ? `1px solid ${opt.color}50` : '1px solid var(--border)',
                      color: depth === opt.value ? opt.color : 'var(--text-muted)',
                      fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-mono)',
                      transition: 'all 0.2s', textAlign: 'center'
                    }}
                  >
                    <div>{opt.label}</div>
                    <div style={{ fontSize: 10, opacity: 0.7 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Focus Areas */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Focus Areas (optional)
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  value={focusInput}
                  onChange={e => setFocusInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addFocusArea()}
                  placeholder="Add focus area..."
                  style={{
                    flex: 1, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    borderRadius: 6, color: 'var(--text-primary)', padding: '7px 10px',
                    fontSize: 12, outline: 'none', fontFamily: 'var(--font-body)'
                  }}
                />
                <button onClick={addFocusArea} style={{
                  width: 32, height: 32, borderRadius: 6, background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)', color: 'var(--text-muted)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Icon name="plus" size={14} />
                </button>
              </div>
              {focusAreas.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                  {focusAreas.map(area => (
                    <span key={area} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '3px 8px', borderRadius: 999,
                      background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)',
                      color: '#38bdf8', fontSize: 11
                    }}>
                      {area}
                      <button onClick={() => setFocusAreas(p => p.filter(a => a !== area))}
                        style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 0 }}>
                        <Icon name="x" size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Research Button */}
            <button
              onClick={startResearch}
              disabled={isResearching || !topic.trim()}
              style={{
                width: '100%', marginTop: 20, padding: '13px',
                borderRadius: 10, border: 'none', cursor: isResearching || !topic.trim() ? 'not-allowed' : 'pointer',
                background: isResearching || !topic.trim()
                  ? 'var(--bg-secondary)'
                  : 'linear-gradient(135deg, #38bdf8, #818cf8)',
                color: isResearching || !topic.trim() ? 'var(--text-muted)' : 'white',
                fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.2s',
                boxShadow: isResearching || !topic.trim() ? 'none' : '0 0 24px rgba(56,189,248,0.25)'
              }}
            >
              {isResearching ? (
                <><span className="animate-spin"><Icon name="loader" size={15} /></span> Researching...</>
              ) : (
                <><Icon name="sparkle" size={15} /> Start Research</>
              )}
            </button>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6, fontFamily: 'var(--font-mono)' }}>
              ⌘ + Enter to run
            </div>
          </div>

          {/* Stats */}
          {reportMeta && (
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: 20, animation: 'fadeUp 0.4s ease'
            }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Report Stats
              </div>
              {[
                { label: 'Questions', value: reportMeta.questions?.length || 0, color: '#818cf8' },
                { label: 'Sources', value: reportMeta.findings_count || 0, color: '#38bdf8' },
                { label: 'Depth', value: reportMeta.depth?.toUpperCase(), color: '#fb923c' },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stat.label}</span>
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: stat.color, fontWeight: 600 }}>{stat.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel - Output */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Agent Log */}
          {(isResearching || events.length > 0) && (
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', marginBottom: 16, overflow: 'hidden'
            }}>
              <div style={{
                padding: '12px 20px', borderBottom: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: isResearching ? '#38bdf8' : '#34d399', animation: isResearching ? 'pulse-glow 1s infinite' : 'none' }} />
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                    Agent Activity Log
                  </span>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {progress}%
                </span>
              </div>
              <div style={{ padding: '4px 0 4px' }}>
                <div style={{ padding: '4px 20px 8px' }}>
                  <ProgressBar value={progress} />
                </div>
                <div ref={logsRef} style={{ maxHeight: 200, overflowY: 'auto', padding: '0 20px' }}>
                  {events.map((evt, i) => <LogItem key={i} event={evt} index={i} />)}
                </div>
              </div>
            </div>
          )}

          {/* Report Area */}
          {report ? (
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', overflow: 'hidden', animation: 'fadeUp 0.5s ease'
            }}>
              {/* Tabs */}
              <div style={{
                display: 'flex', borderBottom: '1px solid var(--border)',
                padding: '0 20px', gap: 4, alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {['report', 'chat'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={{
                      padding: '14px 16px', background: 'none', border: 'none',
                      borderBottom: activeTab === tab ? '2px solid #38bdf8' : '2px solid transparent',
                      color: activeTab === tab ? '#38bdf8' : 'var(--text-muted)',
                      cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-mono)',
                      textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600,
                      transition: 'all 0.2s', marginBottom: -1,
                      display: 'flex', alignItems: 'center', gap: 6
                    }}>
                      <Icon name={tab === 'report' ? 'chart' : 'bot'} size={13} />
                      {tab === 'report' ? 'Report' : 'Chat with Report'}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={copyReport} style={{
                    display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px',
                    borderRadius: 6, background: copied ? 'rgba(52,211,153,0.1)' : 'var(--bg-secondary)',
                    border: copied ? '1px solid rgba(52,211,153,0.3)' : '1px solid var(--border)',
                    color: copied ? '#34d399' : 'var(--text-muted)', cursor: 'pointer',
                    fontSize: 11, fontFamily: 'var(--font-mono)', transition: 'all 0.2s'
                  }}>
                    <Icon name={copied ? 'check' : 'copy'} size={12} />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button onClick={downloadReport} style={{
                    display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px',
                    borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11, fontFamily: 'var(--font-mono)'
                  }}>
                    <Icon name="download" size={12} /> .md
                  </button>
                </div>
              </div>

              {/* Report Content */}
              {activeTab === 'report' && (
                <div style={{ padding: '28px 32px', maxHeight: '65vh', overflowY: 'auto' }}>
                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{report}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Chat */}
              {activeTab === 'chat' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '65vh' }}>
                  <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                    {chatMessages.length === 0 && (
                      <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                        <div style={{ fontSize: 32, marginBottom: 12 }}>🤖</div>
                        <div>Ask anything about your research report</div>
                      </div>
                    )}
                    {chatMessages.map((msg, i) => (
                      <div key={i} style={{
                        display: 'flex', gap: 12, marginBottom: 16, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        animation: 'fadeUp 0.3s ease'
                      }}>
                        {msg.role === 'assistant' && (
                          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Icon name="brain" size={14} />
                          </div>
                        )}
                        <div style={{
                          maxWidth: '75%', padding: '10px 14px', borderRadius: 12,
                          background: msg.role === 'user' ? 'rgba(56,189,248,0.1)' : 'var(--bg-secondary)',
                          border: msg.role === 'user' ? '1px solid rgba(56,189,248,0.2)' : '1px solid var(--border)',
                          color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6
                        }}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isChatting && (
                      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span className="animate-spin"><Icon name="loader" size={13} /></span>
                        </div>
                        <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 13 }}>
                          Thinking...
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                    <input
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendChat()}
                      placeholder="Ask about the research..."
                      style={{
                        flex: 1, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                        borderRadius: 8, color: 'var(--text-primary)', padding: '10px 14px',
                        fontSize: 13, outline: 'none', fontFamily: 'var(--font-body)'
                      }}
                    />
                    <button onClick={sendChat} disabled={!chatInput.trim() || isChatting} style={{
                      padding: '10px 16px', borderRadius: 8, border: 'none',
                      background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
                      color: 'white', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600
                    }}>
                      <Icon name="send" size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !isResearching && events.length === 0 ? (
            /* Empty State */
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: 60, textAlign: 'center'
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: 18,
                background: 'linear-gradient(135deg, rgba(56,189,248,0.1), rgba(129,140,248,0.1))',
                border: '1px solid rgba(56,189,248,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <Icon name="brain" size={28} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 10 }}>
                Autonomous Research Agent
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7, maxWidth: 400, margin: '0 auto 32px' }}>
                Enter any topic and watch the AI agent plan, search, analyze, and synthesize a comprehensive research report in real-time.
              </div>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                {[
                  '🤖 Agentic AI workflow',
                  '🔍 Multi-source research',
                  '📊 GPT-4o synthesis',
                  '💬 Chat with results',
                ].map(f => (
                  <div key={f} style={{
                    padding: '6px 14px', borderRadius: 999,
                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    fontSize: 12, color: 'var(--text-secondary)'
                  }}>{f}</div>
                ))}
              </div>
              <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontFamily: 'var(--font-mono)' }}>Try these topics:</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['Impact of AI on software jobs', 'Future of quantum computing', 'Web3 and DeFi 2025', 'Climate tech startups'].map(t => (
                    <button key={t} onClick={() => setTopic(t)} style={{
                      padding: '6px 14px', borderRadius: 8, background: 'none',
                      border: '1px solid var(--border)', color: 'var(--text-secondary)',
                      cursor: 'pointer', fontSize: 12, transition: 'all 0.2s',
                      fontFamily: 'var(--font-body)'
                    }}
                    onMouseEnter={e => { e.target.style.borderColor = '#38bdf840'; e.target.style.color = '#38bdf8'; }}
                    onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-secondary)'; }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
