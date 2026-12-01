import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, BrainCircuit, Check, ChevronDown,
  CircleHelp, Command, Cpu, Headphones, LayoutDashboard, Menu, MessageSquare,
  Plus, RadioTower, RefreshCw, Send, Settings2, ShieldCheck, Sparkles,
  Target, X, Zap, AlertTriangle, Clock3, Database, CircleDot, Wifi, WifiOff
} from 'lucide-react'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
type Page = 'overview' | 'support' | 'memory' | 'incidents' | 'outcomes'
type Incident = { issue_category: string; affected_customers: number; customer_ids?: string[]; severity: string; message: string }
type ChatMessage = { role: 'user' | 'assistant'; content: string; memory?: string }

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'WORKSPACE' },
  { id: 'support', label: 'AI Support', icon: MessageSquare, group: 'WORKSPACE' },
  { id: 'memory', label: 'Customer Memory', icon: BrainCircuit, group: 'INTELLIGENCE' },
  { id: 'incidents', label: 'Incident Intelligence', icon: RadioTower, group: 'INTELLIGENCE' },
  { id: 'outcomes', label: 'Resolution Outcomes', icon: Target, group: 'INTELLIGENCE' },
]

function App() {
  const [page, setPage] = useState<Page>('overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)
  const [apiMessage, setApiMessage] = useState('Checking connection')
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [incidentLoading, setIncidentLoading] = useState(false)
  const [customerId, setCustomerId] = useState('CUST-001')
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi, I’m EchoDesk. I can help with customer questions, troubleshooting, and follow-up. I also use relevant customer memory when it is available. What can I help you with?' }
  ])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [outcome, setOutcome] = useState({ customer_id: 'CUST-001', issue: '', action: '', outcome: 'resolved', details: '' })
  const [outcomeState, setOutcomeState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')
  const [outcomeMessage, setOutcomeMessage] = useState('')
  const [report, setReport] = useState({ customer_id: 'CUST-001', issue_category: '' })
  const [reportState, setReportState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')
  const [reportMessage, setReportMessage] = useState('')

  async function checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`)
      if (!res.ok) throw new Error(`Health check returned ${res.status}`)
      const data = await res.json()
      setApiOnline(true); setApiMessage(data.message || 'Backend connected')
    } catch (e) {
      setApiOnline(false); setApiMessage(e instanceof Error ? e.message : 'Unable to reach backend')
    }
  }
  async function loadIncidents() {
    setIncidentLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/incidents`)
      if (!res.ok) throw new Error(`Could not load incidents (${res.status})`)
      const data = await res.json()
      setIncidents(Array.isArray(data.incidents) ? data.incidents : [])
    } catch (e) {
      setApiMessage(e instanceof Error ? e.message : 'Incident request failed')
    } finally { setIncidentLoading(false) }
  }
  useEffect(() => { checkHealth(); loadIncidents(); const id = window.setInterval(checkHealth, 30000); return () => window.clearInterval(id) }, [])

  async function sendChat(e: React.FormEvent) {
    e.preventDefault()
    const message = draft.trim()
    if (!message || sending) return
    setMessages(prev => [...prev, { role: 'user', content: message }])
    setDraft(''); setSending(true)
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: customerId.trim() || 'CUST-001', message })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || `Chat request failed (${res.status})`)
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || 'The assistant returned an empty response.', memory: data.memory_used }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `I couldn't reach the chat service. ${e instanceof Error ? e.message : 'Check that the backend is running.'}` }])
    } finally { setSending(false) }
  }
  async function saveOutcome(e: React.FormEvent) {
    e.preventDefault(); setOutcomeState('saving'); setOutcomeMessage('')
    try {
      const res = await fetch(`${API_BASE}/api/outcomes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(outcome) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not save outcome')
      setOutcomeState('success'); setOutcomeMessage(data.message || 'Outcome recorded successfully.')
      setOutcome({ customer_id: customerId, issue: '', action: '', outcome: 'resolved', details: '' })
    } catch (e) { setOutcomeState('error'); setOutcomeMessage(e instanceof Error ? e.message : 'Request failed') }
  }
  async function submitReport(e: React.FormEvent) {
    e.preventDefault(); setReportState('saving'); setReportMessage('')
    try {
      const res = await fetch(`${API_BASE}/api/incidents/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(report) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not submit report')
      setReportState('success'); setReportMessage(`Report submitted. ${data.incidents_detected ?? 0} incident pattern(s) currently detected.`)
      setReport({ customer_id: customerId, issue_category: '' }); await loadIncidents()
    } catch (e) { setReportState('error'); setReportMessage(e instanceof Error ? e.message : 'Request failed') }
  }

  const latestMemory = useMemo(() => [...messages].reverse().find(m => m.role === 'assistant' && m.memory)?.memory || '', [messages])
  const pageTitle = navItems.find(n => n.id === page)?.label || 'Overview'

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Command size={19}/></div><div><div className="brand-name">echodesk<span>.</span></div><div className="brand-sub">SUPPORT INTELLIGENCE</div></div><button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">N</div><div className="workspace-copy"><strong>Northstar workspace</strong><span>Prototype environment</span></div><ChevronDown size={15}/></div>
      {['WORKSPACE', 'INTELLIGENCE'].map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{navItems.filter(n => n.group === group).map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setMobileNav(false) }}><Icon size={17}/><span>{item.label}</span>{item.id === 'incidents' && incidents.length > 0 && <em>{incidents.length}</em>}</button> })}</div>)}
      <div className="sidebar-bottom"><div className="sidebar-help"><CircleHelp size={17}/><span>Help & documentation</span></div><div className="profile"><div className="profile-avatar">ED</div><div className="profile-copy"><strong>EchoDesk Admin</strong><span>Workspace owner</span></div><Settings2 size={17}/></div></div>
    </aside>
    {mobileNav && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle}</strong></div></div><div className="topbar-right"><div className={`connection ${apiOnline === true ? 'online' : apiOnline === false ? 'offline' : ''}`} title={apiMessage}><span className="status-dot"/>{apiOnline === true ? 'Backend connected' : apiOnline === false ? 'Backend offline' : 'Connecting'}</div><button className="icon-btn" title="Refresh data" onClick={() => { checkHealth(); loadIncidents() }}><RefreshCw size={16}/></button><div className="top-avatar">A</div></div></header>
      <div className="page-content">
        {page === 'overview' && <Overview apiOnline={apiOnline} incidents={incidents} onNavigate={setPage} onRefresh={loadIncidents} />}
        {page === 'support' && <Support messages={messages} draft={draft} setDraft={setDraft} sending={sending} sendChat={sendChat} customerId={customerId} setCustomerId={setCustomerId}/>}
        {page === 'memory' && <Memory customerId={customerId} setCustomerId={setCustomerId} latestMemory={latestMemory} onGoSupport={() => setPage('support')}/>}
        {page === 'incidents' && <Incidents incidents={incidents} loading={incidentLoading} report={report} setReport={setReport} submitReport={submitReport} reportState={reportState} reportMessage={reportMessage} onRefresh={loadIncidents}/>}
        {page === 'outcomes' && <Outcomes outcome={outcome} setOutcome={setOutcome} saveOutcome={saveOutcome} state={outcomeState} message={outcomeMessage}/>}
      </div>
      <footer className="footer"><span>EchoDesk <b>·</b> Outcome-aware support intelligence</span><span>Prototype v1.0 <b>·</b> API: {API_BASE}</span></footer>
    </main>
  </div>
}

function PageIntro({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc: string; action?: React.ReactNode }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>
}
function Overview({ apiOnline, incidents, onNavigate, onRefresh }: { apiOnline: boolean | null; incidents: Incident[]; onNavigate: (p: Page) => void; onRefresh: () => void }) {
  return <><PageIntro eyebrow="YOUR COMMAND CENTER" title="Good to see you." desc="A clear view of your support intelligence, memory and resolution signals." action={<button className="button button-secondary" onClick={onRefresh}><RefreshCw size={15}/> Refresh data</button>}/>
    <div className="hero-panel"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="hero-content"><div className="hero-tag"><Sparkles size={13}/> OUTCOME-AWARE AI</div><h2>Every conversation<br/>makes support <span>smarter.</span></h2><p>EchoDesk remembers context, learns from outcomes and helps surface patterns across customer issues.</p><button className="button button-light" onClick={() => onNavigate('support')}>Open AI support <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><BrainCircuit size={54}/></div><div className="art-node node-a"><Zap size={15}/></div><div className="art-node node-b"><Database size={15}/></div><div className="art-node node-c"><Activity size={15}/></div></div></div>
    <div className="section-heading"><div><h2>System snapshot</h2><p>Live signals from your connected backend</p></div><span className={`live-label ${apiOnline ? 'live' : ''}`}><i/>{apiOnline ? 'LIVE CONNECTION' : apiOnline === false ? 'CONNECTION ISSUE' : 'CHECKING STATUS'}</span></div>
    <div className="stat-grid"><Stat icon={Wifi} label="Backend status" value={apiOnline ? 'Online' : apiOnline === false ? 'Offline' : 'Checking'} note={apiOnline ? 'Health endpoint responding' : 'Waiting for API response'} tone={apiOnline ? 'green' : 'violet'}/><Stat icon={RadioTower} label="Active incident patterns" value={String(incidents.length)} note="Detected in the current time window" tone="blue"/><Stat icon={BrainCircuit} label="Customer memory" value="Connected" note="Hindsight used by AI chat" tone="violet"/><Stat icon={Target} label="Outcome learning" value="Enabled" note="Outcome submission endpoint available" tone="amber"/></div>
    <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Incident intelligence</h3><p>Patterns detected by your backend</p></div><button className="text-button" onClick={() => onNavigate('incidents')}>View all <ArrowUpRight size={14}/></button></div>{incidents.length ? incidents.slice(0,3).map((x,i)=><div className="incident-row" key={`${x.issue_category}-${i}`}><div className="incident-icon"><AlertTriangle size={17}/></div><div className="incident-copy"><strong>{x.issue_category}</strong><span>{x.message}</span></div><div className="affected">{x.affected_customers}<small>customers</small></div></div>) : <Empty icon={ShieldCheck} title="No active patterns detected" text="When three or more distinct customers report the same issue within 30 minutes, it will appear here."/>}</section>
    <section className="panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Jump into your core workflows</p></div></div><Quick icon={MessageSquare} title="Start an AI conversation" desc="Ask EchoDesk anything" onClick={() => onNavigate('support')}/><Quick icon={BrainCircuit} title="Explore customer memory" desc="Inspect memory returned by chat" onClick={() => onNavigate('memory')}/><Quick icon={Target} title="Record a resolution" desc="Save a customer support outcome" onClick={() => onNavigate('outcomes')}/></section></div>
  </>
}
function Stat({ icon: Icon, label, value, note, tone }: { icon: typeof Wifi; label: string; value: string; note: string; tone: string }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div> }
function Quick({ icon: Icon, title, desc, onClick }: { icon: typeof Wifi; title: string; desc: string; onClick: () => void }) { return <button className="quick-action" onClick={onClick}><div className="quick-icon"><Icon size={17}/></div><div><strong>{title}</strong><span>{desc}</span></div><ArrowUpRight size={16}/></button> }
function Empty({ icon: Icon, title, text }: { icon: typeof Wifi; title: string; text: string }) { return <div className="empty-state"><div className="empty-icon"><Icon size={21}/></div><strong>{title}</strong><p>{text}</p></div> }

function Support({ messages, draft, setDraft, sending, sendChat, customerId, setCustomerId }: { messages: ChatMessage[]; draft: string; setDraft: (s:string)=>void; sending: boolean; sendChat: (e:React.FormEvent)=>void; customerId:string; setCustomerId:(s:string)=>void }) {
  const [showMemory, setShowMemory] = useState<number | null>(null)
  return <><PageIntro eyebrow="CONVERSATIONAL INTELLIGENCE" title="AI Support" desc="A general-purpose AI agent with customer-scoped memory, powered by Groq and Hindsight."/>
    <div className="chat-layout"><section className="panel chat-panel"><div className="chat-head"><div className="chat-agent"><div className="agent-avatar"><Sparkles size={19}/></div><div><strong>EchoDesk assistant</strong><span><i className="online-dot"/> Ready for conversation</span></div></div><div className="chat-model">MEMORY-AWARE</div></div><div className="chat-messages">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="message-avatar">{m.role === 'assistant' ? <Command size={15}/> : 'Y'}</div><div className="message-body"><div className="message-author">{m.role === 'assistant' ? 'EchoDesk' : 'You'}</div><div className="message-bubble">{m.content}</div>{m.memory && <><button className="memory-used-toggle" onClick={()=>setShowMemory(showMemory===i?null:i)}><BrainCircuit size={13}/> {showMemory===i?'Hide':'View'} retrieved memory context</button>{showMemory===i&&<div className="memory-context">{m.memory}</div>}</>}</div></div>)}{sending&&<div className="message assistant"><div className="message-avatar"><Command size={15}/></div><div className="message-body"><div className="message-author">EchoDesk</div><div className="message-bubble typing"><i/><i/><i/></div></div></div>}</div><form className="chat-compose" onSubmit={sendChat}><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask EchoDesk anything..." rows={2} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();(e.currentTarget.form as HTMLFormElement)?.requestSubmit()}}}/><div className="compose-bottom"><span>Enter to send · Shift + Enter for new line</span><button className="send-button" type="submit" disabled={!draft.trim()||sending}><Send size={16}/></button></div></form></section>
    <aside className="panel context-panel"><div className="panel-heading"><div><h3>Conversation context</h3><p>Customer-scoped memory</p></div><div className="context-pulse"><span/></div></div><label className="field-label">CUSTOMER ID</label><input className="field" value={customerId} onChange={e=>setCustomerId(e.target.value)} placeholder="e.g. CUST-001"/><div className="context-divider"/><div className="context-feature"><div className="feature-icon purple"><BrainCircuit size={17}/></div><div><strong>Persistent memory</strong><p>Relevant history is recalled before each AI response and new conversations are retained.</p></div></div><div className="context-feature"><div className="feature-icon blue"><ShieldCheck size={17}/></div><div><strong>Customer isolation</strong><p>Memory queries are scoped to the customer ID supplied with the chat request.</p></div></div><div className="context-note"><Sparkles size={15}/><span>Memory is retrieved by the backend. Expand “retrieved memory context” under an assistant reply to inspect what was returned.</span></div></aside></div>
  </>
}
function Memory({ customerId, setCustomerId, latestMemory, onGoSupport }: { customerId:string; setCustomerId:(s:string)=>void; latestMemory:string; onGoSupport:()=>void }) {
  return <><PageIntro eyebrow="PERSISTENT CUSTOMER CONTEXT" title="Customer Memory" desc="Inspect the memory context returned by Hindsight during your latest AI support conversation." action={<button className="button button-primary" onClick={onGoSupport}><MessageSquare size={15}/> Open AI support</button>}/><div className="memory-hero"><div className="memory-hero-icon"><BrainCircuit size={26}/></div><div><div className="eyebrow">HINDSIGHT MEMORY LAYER</div><h2>Context that carries forward.</h2><p>EchoDesk recalls relevant customer interactions before generating a response, then retains the new exchange.</p></div></div><section className="panel memory-inspector"><div className="panel-heading"><div><h3>Latest retrieved context</h3><p>Returned by <code>POST /api/chat</code></p></div><span className="source-chip"><Database size={13}/> Hindsight</span></div><label className="field-label">CUSTOMER ID USED IN CHAT</label><input className="field narrow" value={customerId} onChange={e=>setCustomerId(e.target.value)}/><div className="memory-result">{latestMemory ? <pre>{latestMemory}</pre> : <Empty icon={BrainCircuit} title="No retrieved context to display yet" text="Start a conversation in AI Support. The backend returns memory_used with each successful reply, and it will be shown here."/>}</div></section><div className="notice"><CircleHelp size={17}/><span><strong>Current API limitation:</strong> the supplied backend has no standalone customer-memory search/list endpoint. This page displays memory returned by chat; it does not fabricate a customer directory or memory records.</span></div></>
}
function Incidents({ incidents, loading, report, setReport, submitReport, reportState, reportMessage, onRefresh }: { incidents:Incident[]; loading:boolean; report:{customer_id:string;issue_category:string}; setReport:(v:{customer_id:string;issue_category:string})=>void; submitReport:(e:React.FormEvent)=>void; reportState:string; reportMessage:string; onRefresh:()=>void }) {
  return <><PageIntro eyebrow="CROSS-CUSTOMER SIGNALS" title="Incident Intelligence" desc="Detect recurring issue categories reported by multiple customers within a rolling time window." action={<button className="button button-secondary" onClick={onRefresh}><RefreshCw size={15}/> Refresh incidents</button>}/><div className="incident-rule"><div className="rule-symbol"><RadioTower size={21}/></div><div><strong>Detection rule</strong><p>At least <b>3 distinct customers</b> report the same issue category within <b>30 minutes</b>. The backend labels matching patterns as high severity.</p></div><span className="rule-tag">CURRENT CONFIG</span></div><div className="section-heading"><div><h2>Detected patterns</h2><p>Results from <code>GET /api/incidents</code></p></div><span className="count-chip">{incidents.length} detected</span></div>{loading?<div className="panel loading-panel"><RefreshCw className="spin" size={18}/> Loading incident patterns...</div>:incidents.length===0?<div className="panel"><Empty icon={ShieldCheck} title="No incident patterns detected" text="No issue category currently meets the configured threshold. Submit reports below to test the detection workflow with distinct customer IDs."/></div>:<div className="incident-list">{incidents.map((x,i)=><div className="panel detected-card" key={`${x.issue_category}-${i}`}><div className="detected-top"><div className="incident-icon large"><AlertTriangle size={19}/></div><span className="severity">{x.severity} severity</span></div><h3>{x.issue_category}</h3><p>{x.message}</p><div className="detected-meta"><span><Target size={14}/>{x.affected_customers} affected customers</span>{x.customer_ids?.length ? <span><Database size={14}/>{x.customer_ids.join(', ')}</span>:null}</div></div>)}</div>}
    <section className="panel report-panel"><div className="panel-heading"><div><h3>Submit an issue report</h3><p>Test or register a customer-reported issue</p></div><div className="report-icon"><Plus size={17}/></div></div><form className="form-grid" onSubmit={submitReport}><div><label className="field-label">CUSTOMER ID</label><input className="field" value={report.customer_id} onChange={e=>setReport({...report,customer_id:e.target.value})} required placeholder="CUST-001"/></div><div><label className="field-label">ISSUE CATEGORY</label><input className="field" value={report.issue_category} onChange={e=>setReport({...report,issue_category:e.target.value})} required placeholder="e.g. payment failure"/></div><div className="form-submit"><button className="button button-primary" disabled={reportState==='saving'} type="submit">{reportState==='saving'?'Submitting...':'Submit report'} <ArrowUpRight size={15}/></button></div></form>{reportMessage&&<div className={`form-feedback ${reportState}`}>{reportState==='success'?<Check size={15}/>:<AlertTriangle size={15}/>} {reportMessage}</div>}</section>
  </>
}
function Outcomes({ outcome, setOutcome, saveOutcome, state, message }: { outcome:{customer_id:string;issue:string;action:string;outcome:string;details:string}; setOutcome:(v:{customer_id:string;issue:string;action:string;outcome:string;details:string})=>void; saveOutcome:(e:React.FormEvent)=>void; state:string; message:string }) {
  return <><PageIntro eyebrow="LEARNING FROM RESOLUTION" title="Resolution Outcomes" desc="Record what was tried and whether it worked. EchoDesk can use these outcome records to guide future recommendations."/><div className="outcome-layout"><section className="panel outcome-form-panel"><div className="panel-heading"><div><h3>Record a customer outcome</h3><p>Submit a resolution record to the backend</p></div><div className="report-icon"><Target size={18}/></div></div><form className="outcome-form" onSubmit={saveOutcome}><div><label className="field-label">CUSTOMER ID</label><input className="field" value={outcome.customer_id} onChange={e=>setOutcome({...outcome,customer_id:e.target.value})} required placeholder="CUST-001"/></div><div><label className="field-label">CUSTOMER ISSUE</label><input className="field" value={outcome.issue} onChange={e=>setOutcome({...outcome,issue:e.target.value})} required placeholder="What problem did the customer experience?"/></div><div><label className="field-label">ACTION / SOLUTION ATTEMPTED</label><textarea className="field textarea-field" value={outcome.action} onChange={e=>setOutcome({...outcome,action:e.target.value})} required placeholder="What action was taken?" rows={3}/></div><div><label className="field-label">OUTCOME</label><select className="field" value={outcome.outcome} onChange={e=>setOutcome({...outcome,outcome:e.target.value})}><option value="resolved">Resolved</option><option value="failed">Failed</option><option value="partially_resolved">Partially resolved</option><option value="pending">Pending</option></select></div><div><label className="field-label">ADDITIONAL DETAILS <span className="optional">(OPTIONAL)</span></label><textarea className="field textarea-field" value={outcome.details} onChange={e=>setOutcome({...outcome,details:e.target.value})} placeholder="Add any useful context..." rows={3}/></div><button className="button button-primary full-button" disabled={state==='saving'} type="submit">{state==='saving'?'Saving outcome...':'Save outcome'} <ArrowUpRight size={15}/></button>{message&&<div className={`form-feedback ${state}`}>{state==='success'?<Check size={15}/>:<AlertTriangle size={15}/>} {message}</div>}</form></section><aside className="panel learning-panel"><div className="learning-art"><div className="learning-orbit orbit-1"/><div className="learning-orbit orbit-2"/><div className="learning-center"><Target size={31}/></div><div className="learning-spark spark-1"><Check size={13}/></div><div className="learning-spark spark-2"><ArrowDownRight size={13}/></div></div><div className="eyebrow">THE FEEDBACK LOOP</div><h3>Better decisions,<br/>with every outcome.</h3><div className="loop-step"><span>01</span><div><b>Capture</b><p>Record the issue and attempted action.</p></div></div><div className="loop-step"><span>02</span><div><b>Evaluate</b><p>Mark the result as resolved, failed or pending.</p></div></div><div className="loop-step"><span>03</span><div><b>Improve</b><p>Outcome records are available to your outcome service for future guidance.</p></div></div><div className="notice compact"><CircleHelp size={15}/><span>The supplied API supports saving outcomes. A read/analytics endpoint was not included, so historical outcome charts are not displayed.</span></div></aside></div></>
}

export default App
