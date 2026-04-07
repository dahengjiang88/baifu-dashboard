import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase.js'

const THEMES = {
  dark: {
    pageBg: "#0d0d0d", cardBg: "#1a1a1a", cardBorder: "#333", text: "#ffffff",
    textSec: "#cccccc", headerBg: "#111111", barBg: "#333333",
    inputBg: "#222", inputBorder: "#555", inputText: "#fff",
    adminBg: "#111", adminCard: "#1a1a1a", rowBg: "#222", muted: "#bbb",
  },
  light: {
    pageBg: "#f0f0ec", cardBg: "#ffffff", cardBorder: "#ddd", text: "#111111",
    textSec: "#333333", headerBg: "#ffffff", barBg: "#e0e0e0",
    inputBg: "#fff", inputBorder: "#ccc", inputText: "#111",
    adminBg: "#f0f0ec", adminCard: "#ffffff", rowBg: "#f7f7f4", muted: "#666",
  },
}
const ACCENTS = ["#22c55e","#3b82f6","#f59e0b","#a855f7","#ef4444","#06b6d4","#ec4899","#84cc16","#f97316","#6366f1"]
const getAccent = (i) => ACCENTS[i % ACCENTS.length]
const today = () => new Date().toISOString().slice(0, 10)

function Dashboard({ orders, trackers, onUpdateCount, theme }) {
  const T = THEMES[theme]
  const [now, setNow] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])
  const dateStr = now.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })
  const timeStr = now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })

  return (
    <div style={{ minHeight: "100vh", background: T.pageBg, color: T.text, padding: "20px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, paddingBottom: 14, borderBottom: "2px solid " + T.cardBorder }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 900, letterSpacing: 3 }}>百福豆腐 · 生产看板</h1>
          <div style={{ color: T.textSec, fontSize: 15, marginTop: 4, fontWeight: 500 }}>{dateStr}</div>
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{timeStr}</div>
      </div>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 18, fontWeight: 700 }}>📋 今日订单</span>
        <span style={{ fontSize: 15, color: T.textSec, marginLeft: 10 }}>共 {orders.length} 个 — 左右滑动查看更多 →</span>
      </div>
      {orders.length === 0 && <div style={{ color: T.muted, padding: 30, textAlign: "center", fontSize: 16 }}>暂无订单</div>}
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 14, marginBottom: 28, scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}>
        {orders.map((o, i) => {
          const accent = getAccent(i)
          const carts = o.per_cart > 0 ? Math.ceil(o.quantity / o.per_cart) : "—"
          return (
            <div key={o.id} style={{ minWidth: 200, flex: "0 0 auto", scrollSnapAlign: "start", background: T.cardBg, borderRadius: 12, padding: "16px 18px", borderLeft: "5px solid " + accent }}>
              <div style={{ fontSize: 14, color: T.textSec, fontWeight: 600 }}>{o.company}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: accent, margin: "6px 0" }}>{o.product}</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{o.quantity.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 500, color: T.textSec }}>件</span></div>
              <div style={{ fontSize: 15, color: T.textSec, marginTop: 4, fontWeight: 700 }}>{o.per_cart}件/车 → <span style={{ color: T.text, fontWeight: 900 }}>{carts}车</span></div>
            </div>
          )
        })}
      </div>
      <div style={{ marginBottom: 10 }}>
        <span style={{ fontSize: 18, fontWeight: 700 }}>🔢 生产进度</span>
        <span style={{ fontSize: 15, color: T.textSec, marginLeft: 10 }}>每车 = 4篮</span>
      </div>
      {trackers.length === 0 && <div style={{ color: T.muted, padding: 30, textAlign: "center", fontSize: 16 }}>暂无生产任务</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 14 }}>
        {trackers.map((tr, i) => {
          const accent = getAccent(i)
          const count = tr.current_count || 0
          const pct = tr.target_carts > 0 ? Math.min((count / tr.target_carts) * 100, 100) : 0
          const done = count >= tr.target_carts
          const over = count > tr.target_carts
          return (
            <div key={tr.id} style={{ background: T.cardBg, borderRadius: 14, padding: "18px 20px", border: done ? "3px solid #22c55e" : "2px solid " + T.cardBorder }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: accent }}>{tr.product}</span>
                  <span style={{ fontSize: 15, color: T.textSec, fontWeight: 600 }}>{tr.company}</span>
                </div>
                {done && <span style={{ background: over ? "#dc2626" : "#22c55e", color: "#fff", fontSize: 14, fontWeight: 800, padding: "3px 12px", borderRadius: 20 }}>{over ? "超产!" : "✓ 完成"}</span>}
              </div>
              <div style={{ fontSize: 15, color: T.textSec, marginBottom: 10, fontWeight: 600 }}>目标: <span style={{ color: T.text, fontWeight: 800, fontSize: 17 }}>{tr.target_carts} 车</span><span style={{ marginLeft: 8 }}>({tr.per_cart}件/车)</span></div>
              <div style={{ height: 32, background: T.barBg, borderRadius: 16, overflow: "hidden", marginBottom: 14, position: "relative" }}>
                <div style={{ height: "100%", borderRadius: 16, width: pct + "%", background: over ? "#dc2626" : done ? "#22c55e" : accent, transition: "width 0.3s" }} />
                <span style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 17, fontWeight: 900, color: T.text, textShadow: theme === "dark" ? "0 1px 4px rgba(0,0,0,.9)" : "0 1px 2px rgba(255,255,255,.8)" }}>{count} / {tr.target_carts} 车</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => onUpdateCount(tr.id, count + 1)} style={{ flex: 3, padding: "16px 0", fontSize: 22, fontWeight: 900, background: accent, color: "#000", border: "none", borderRadius: 12, cursor: "pointer" }}>＋ 加一车</button>
                <button onClick={() => onUpdateCount(tr.id, Math.max(0, count - 1))} style={{ flex: 1, padding: "16px 0", fontSize: 18, fontWeight: 800, background: theme === "dark" ? "#444" : "#ddd", color: theme === "dark" ? "#fff" : "#333", border: "none", borderRadius: 12, cursor: "pointer" }}>− 减一</button>
                <button onClick={() => onUpdateCount(tr.id, 0)} style={{ flex: 1, padding: "16px 0", fontSize: 15, fontWeight: 800, background: "#dc2626", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer" }}>复位</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Admin({ orders, trackers, history, todaySaved, onAddOrder, onDeleteOrder, onClearOrders, onAddTracker, onDeleteTracker, onClearTrackers, onSaveDay, onDeleteHistory, password, onChangePassword, theme }) {
  const T = THEMES[theme]
  const [oForm, setOForm] = useState({ company: "", product: "", quantity: "", per_cart: "" })
  const [tForm, setTForm] = useState({ company: "", product: "", target_carts: "", per_cart: "" })
  const [showPw, setShowPw] = useState(false)
  const [newPw, setNewPw] = useState("")
  const S = {
    input: { padding: "12px 14px", fontSize: 16, fontWeight: 600, border: "2px solid " + T.inputBorder, borderRadius: 8, background: T.inputBg, color: T.inputText, outline: "none", width: "100%", boxSizing: "border-box" },
    label: { fontSize: 14, color: T.muted, marginBottom: 6, display: "block", fontWeight: 700 },
    btn: { padding: "14px 28px", fontSize: 16, fontWeight: 800, border: "none", borderRadius: 10, cursor: "pointer" },
    card: { background: T.adminCard, borderRadius: 14, padding: "22px 24px", marginBottom: 18, border: "1px solid " + T.cardBorder },
    section: { fontSize: 20, fontWeight: 900, margin: "0 0 16px 0", color: T.text },
  }
  const submitOrder = () => {
    if (!oForm.company || !oForm.product || !oForm.quantity || !oForm.per_cart) { alert("请填写所有字段"); return }
    onAddOrder({ company: oForm.company, product: oForm.product, quantity: Number(oForm.quantity), per_cart: Number(oForm.per_cart) })
    setOForm({ company: "", product: "", quantity: "", per_cart: "" })
  }
  const submitTracker = () => {
    if (!tForm.company || !tForm.product || !tForm.target_carts || !tForm.per_cart) { alert("请填写所有字段"); return }
    onAddTracker({ company: tForm.company, product: tForm.product, target_carts: Number(tForm.target_carts), per_cart: Number(tForm.per_cart) })
    setTForm({ company: "", product: "", target_carts: "", per_cart: "" })
  }
  const changePw = () => {
    if (newPw.length < 4) { alert("密码至少4位"); return }
    onChangePassword(newPw); setNewPw(""); setShowPw(false); alert("密码已修改！")
  }
  return (
    <div style={{ minHeight: "100vh", background: T.adminBg, padding: "24px 28px", color: T.text }}>
      <h1 style={{ fontSize: 26, fontWeight: 900, marginBottom: 20 }}>⚙️ 后台管理</h1>
      <div style={{ ...S.card, borderLeft: "5px solid #3b82f6" }}>
        <h2 style={S.section}>📋 今日订单管理</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div><label style={S.label}>客户名称</label><input style={S.input} placeholder="如 ECYL" value={oForm.company} onChange={e => setOForm(f => ({ ...f, company: e.target.value }))} /></div>
          <div><label style={S.label}>产品名称</label><input style={S.input} placeholder="如 硬豆腐" value={oForm.product} onChange={e => setOForm(f => ({ ...f, product: e.target.value }))} /></div>
          <div><label style={S.label}>订单数量（件）</label><input style={S.input} type="number" placeholder="如 1000" value={oForm.quantity} onChange={e => setOForm(f => ({ ...f, quantity: e.target.value }))} /></div>
          <div><label style={S.label}>每车件数</label><input style={S.input} type="number" placeholder="如 60" value={oForm.per_cart} onChange={e => setOForm(f => ({ ...f, per_cart: e.target.value }))} /></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <button onClick={submitOrder} style={{ ...S.btn, background: "#22c55e", color: "#fff", flex: 1 }}>✓ 添加订单</button>
          <button onClick={() => { if (confirm("确定清空所有订单？")) onClearOrders() }} style={{ ...S.btn, background: "#dc2626", color: "#fff", padding: "14px 20px" }}>🗑 清空订单</button>
        </div>
        {orders.length === 0 && <div style={{ color: T.muted, textAlign: "center", padding: 16 }}>暂无订单</div>}
        {orders.map((o, i) => (
          <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: T.rowBg, borderRadius: 10, borderLeft: "5px solid " + getAccent(i), marginBottom: 8 }}>
            <span style={{ fontWeight: 700 }}>{o.company} — {o.product} — {o.quantity.toLocaleString()}件 — {o.per_cart}件/车 = {Math.ceil(o.quantity / o.per_cart)}车</span>
            <button onClick={() => onDeleteOrder(o.id)} style={{ ...S.btn, background: "#dc2626", color: "#fff", padding: "6px 16px", fontSize: 14 }}>删除</button>
          </div>
        ))}
      </div>
      <div style={{ ...S.card, borderLeft: "5px solid #f59e0b" }}>
        <h2 style={S.section}>🔢 生产进度管理</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div><label style={S.label}>客户名称</label><input style={S.input} placeholder="如 ECYL" value={tForm.company} onChange={e => setTForm(f => ({ ...f, company: e.target.value }))} /></div>
          <div><label style={S.label}>产品名称</label><input style={S.input} placeholder="如 硬豆腐" value={tForm.product} onChange={e => setTForm(f => ({ ...f, product: e.target.value }))} /></div>
          <div><label style={S.label}>目标车数</label><input style={S.input} type="number" placeholder="如 18" value={tForm.target_carts} onChange={e => setTForm(f => ({ ...f, target_carts: e.target.value }))} /></div>
          <div><label style={S.label}>每车件数</label><input style={S.input} type="number" placeholder="如 60" value={tForm.per_cart} onChange={e => setTForm(f => ({ ...f, per_cart: e.target.value }))} /></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <button onClick={submitTracker} style={{ ...S.btn, background: "#22c55e", color: "#fff", flex: 1 }}>✓ 添加进度任务</button>
          <button onClick={() => { if (confirm("确定清空所有生产任务？")) onClearTrackers() }} style={{ ...S.btn, background: "#dc2626", color: "#fff", padding: "14px 20px" }}>🗑 清空任务</button>
        </div>
        {trackers.length === 0 && <div style={{ color: T.muted, textAlign: "center", padding: 16 }}>暂无生产任务</div>}
        {trackers.map((tr, i) => (
          <div key={tr.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: T.rowBg, borderRadius: 10, borderLeft: "5px solid " + getAccent(i), marginBottom: 8 }}>
            <span style={{ fontWeight: 700 }}>{tr.company} — {tr.product} — 目标 {tr.target_carts}车（{tr.per_cart}件/车）</span>
            <button onClick={() => onDeleteTracker(tr.id)} style={{ ...S.btn, background: "#dc2626", color: "#fff", padding: "6px 16px", fontSize: 14 }}>删除</button>
          </div>
        ))}
      </div>
      <div style={{ ...S.card, borderLeft: "5px solid #a855f7" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ ...S.section, margin: 0 }}>📊 历史生产记录</h2>
          {todaySaved
            ? <span style={{ padding: "10px 24px", fontSize: 15, fontWeight: 700, background: "#444", color: "#888", borderRadius: 10 }}>✅ 今日已保存</span>
            : <button onClick={onSaveDay} style={{ ...S.btn, background: "#2563eb", color: "#fff", padding: "10px 24px", fontSize: 15 }}>💾 保存今日记录并归档</button>
          }
        </div>
        {history.length === 0 && <div style={{ color: T.muted, textAlign: "center", padding: 16 }}>暂无历史记录</div>}
        {history.map((h) => (
          <div key={h.id} style={{ marginBottom: 14, padding: "14px 16px", background: T.rowBg, borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>📅 {h.date}</span>
              <button onClick={() => { if (confirm("确定删除这条历史记录？")) onDeleteHistory(h.id) }} style={{ ...S.btn, background: "#dc2626", color: "#fff", padding: "4px 14px", fontSize: 13 }}>删除</button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(h.records || []).map((r, j) => (
                <span key={j} style={{ padding: "6px 14px", background: T.adminCard, borderRadius: 8, fontSize: 14, fontWeight: 700, border: "1px solid " + T.cardBorder }}>
                  {r.company} · {r.product}: <b>{r.completed}/{r.target}车</b> {r.completed >= r.target ? "✅" : "⚠️"}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...S.card, borderLeft: "5px solid #666" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ ...S.section, margin: 0 }}>🔒 修改密码</h2>
          <button onClick={() => setShowPw(!showPw)} style={{ ...S.btn, background: theme === "dark" ? "#333" : "#e5e5e0", color: T.text, padding: "8px 20px", fontSize: 14 }}>{showPw ? "收起" : "展开"}</button>
        </div>
        {showPw && (
          <div style={{ display: "flex", gap: 10, marginTop: 16, alignItems: "end" }}>
            <div style={{ flex: 1 }}><label style={S.label}>新密码</label><input style={S.input} type="password" placeholder="至少4位" value={newPw} onChange={e => setNewPw(e.target.value)} /></div>
            <button onClick={changePw} style={{ ...S.btn, background: "#2563eb", color: "#fff", height: 48 }}>确认修改</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState("dashboard")
  const [theme, setTheme] = useState("dark")
  const [orders, setOrders] = useState([])
  const [trackers, setTrackers] = useState([])
  const [history, setHistory] = useState([])
  const [password, setPassword] = useState("1234")
  const [loggedIn, setLoggedIn] = useState(false)
  const [pwInput, setPwInput] = useState("")
  const [pwErr, setPwErr] = useState(false)
  const [loading, setLoading] = useState(true)

  const todaySaved = history.some(h => h.date === today())

  const loadData = useCallback(async () => {
    try {
      const [ordersRes, trackersRes, historyRes, settingsRes] = await Promise.all([
        supabase.from('orders').select('*').eq('date', today()).order('created_at', { ascending: false }),
        supabase.from('trackers').select('*').eq('date', today()).order('created_at', { ascending: false }),
        supabase.from('history').select('*').order('date', { ascending: false }).limit(30),
        supabase.from('settings').select('*').eq('key', 'admin_password').single(),
      ])
      if (ordersRes.data) setOrders(ordersRes.data)
      if (trackersRes.data) setTrackers(trackersRes.data)
      if (historyRes.data) setHistory(historyRes.data)
      if (settingsRes.data) setPassword(settingsRes.data.value)
    } catch (e) { console.error('Load error:', e) }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    const ch1 = supabase.channel('orders-ch').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
      supabase.from('orders').select('*').eq('date', today()).order('created_at', { ascending: false }).then(r => { if (r.data) setOrders(r.data) })
    }).subscribe()
    const ch2 = supabase.channel('trackers-ch').on('postgres_changes', { event: '*', schema: 'public', table: 'trackers' }, () => {
      supabase.from('trackers').select('*').eq('date', today()).order('created_at', { ascending: false }).then(r => { if (r.data) setTrackers(r.data) })
    }).subscribe()
    return () => { supabase.removeChannel(ch1); supabase.removeChannel(ch2) }
  }, [])

  useEffect(() => {
    const t = setInterval(() => { const h = new Date().getHours(), m = new Date().getMinutes(); if (h === 3 && m === 0) window.location.reload() }, 60000)
    return () => clearInterval(t)
  }, [])

  const addOrder = async (data) => { const { error } = await supabase.from('orders').insert({ ...data, date: today() }); if (error) alert('添加失败: ' + error.message) }
  const deleteOrder = async (id) => { await supabase.from('orders').delete().eq('id', id) }
  const clearOrders = async () => { await supabase.from('orders').delete().eq('date', today()) }
  const addTracker = async (data) => { const { error } = await supabase.from('trackers').insert({ ...data, date: today(), current_count: 0 }); if (error) alert('添加失败: ' + error.message) }
  const deleteTracker = async (id) => { await supabase.from('trackers').delete().eq('id', id) }
  const clearTrackers = async () => { await supabase.from('trackers').delete().eq('date', today()) }
  const updateTrackerCount = async (id, newCount) => { await supabase.from('trackers').update({ current_count: newCount }).eq('id', id) }

  const saveDay = async () => {
    if (todaySaved) { alert("今日记录已保存过，不能重复保存！"); return }
    if (trackers.length === 0) { alert("没有生产任务可保存"); return }
    const records = trackers.map(tr => ({ company: tr.company, product: tr.product, target: tr.target_carts, completed: tr.current_count || 0 }))
    const { error } = await supabase.from('history').insert({ date: today(), records })
    if (error) { alert('保存失败: ' + error.message); return }
    const h = await supabase.from('history').select('*').order('date', { ascending: false }).limit(30)
    if (h.data) setHistory(h.data)
    alert("今日记录已保存！")
  }

  const deleteHistory = async (id) => { await supabase.from('history').delete().eq('id', id); setHistory(h => h.filter(x => x.id !== id)) }
  const changePassword = async (newPw) => { await supabase.from('settings').upsert({ key: 'admin_password', value: newPw }); setPassword(newPw) }

  const T = THEMES[theme]
  const tryLogin = () => { if (pwInput === password) { setLoggedIn(true); setPwErr(false); setPwInput("") } else setPwErr(true) }
  const goAdmin = () => { setLoggedIn(false); setPwInput(""); setPwErr(false); setView("admin") }
  const tabStyle = (active) => ({ padding: "12px 28px", fontSize: 16, fontWeight: 800, cursor: "pointer", border: "none", background: "transparent", borderBottom: active ? "3px solid #22c55e" : "3px solid transparent", color: active ? "#22c55e" : T.muted, fontFamily: "inherit" })

  if (loading) return (<div style={{ minHeight: "100vh", background: T.pageBg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Noto Sans SC',sans-serif" }}><div style={{ color: T.text, fontSize: 20 }}>加载中...</div></div>)

  if (view === "admin" && !loggedIn) {
    return (
      <div style={{ minHeight: "100vh", background: T.pageBg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Noto Sans SC',sans-serif" }}>
        <div style={{ background: T.cardBg, borderRadius: 16, padding: "40px 36px", width: 360, border: "1px solid " + T.cardBorder, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
          <h2 style={{ color: T.text, margin: "0 0 8px 0", fontSize: 22, fontWeight: 800 }}>后台管理登录</h2>
          <p style={{ color: T.muted, fontSize: 14, marginBottom: 24 }}>请输入管理密码</p>
          <input type="password" placeholder="输入密码" value={pwInput} onChange={e => { setPwInput(e.target.value); setPwErr(false) }} onKeyDown={e => e.key === "Enter" && tryLogin()} style={{ width: "100%", padding: "14px 16px", fontSize: 18, fontWeight: 700, border: "2px solid " + (pwErr ? "#dc2626" : T.inputBorder), borderRadius: 10, background: T.inputBg, color: T.inputText, outline: "none", boxSizing: "border-box", textAlign: "center", letterSpacing: 4, fontFamily: "inherit" }} />
          {pwErr && <div style={{ color: "#dc2626", fontSize: 14, fontWeight: 700, marginTop: 8 }}>密码错误，请重试</div>}
          <button onClick={tryLogin} style={{ width: "100%", padding: "14px", fontSize: 17, fontWeight: 800, background: "#22c55e", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", marginTop: 16, fontFamily: "inherit" }}>进入后台</button>
          <button onClick={() => setView("dashboard")} style={{ width: "100%", padding: "12px", fontSize: 14, fontWeight: 600, background: "transparent", color: T.muted, border: "none", cursor: "pointer", marginTop: 10, fontFamily: "inherit" }}>← 返回看板</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}>
      <div style={{ display: "flex", gap: 0, alignItems: "center", background: T.headerBg, borderBottom: "2px solid " + T.cardBorder, padding: "0 20px" }}>
        <button style={tabStyle(view === "dashboard")} onClick={() => { setView("dashboard"); setLoggedIn(false) }}>📺 生产看板</button>
        <button style={tabStyle(view === "admin")} onClick={goAdmin}>⚙️ 后台管理</button>
        <div style={{ flex: 1 }} />
        <button onClick={() => setTheme(t => t === "dark" ? "light" : "dark")} style={{ padding: "8px 16px", fontSize: 14, fontWeight: 700, cursor: "pointer", background: theme === "dark" ? "#333" : "#e5e5e0", color: T.text, border: "none", borderRadius: 8, fontFamily: "inherit" }}>{theme === "dark" ? "☀️ 浅色" : "🌙 深色"}</button>
      </div>
      {view === "dashboard"
        ? <Dashboard orders={orders} trackers={trackers} onUpdateCount={updateTrackerCount} theme={theme} />
        : <Admin orders={orders} trackers={trackers} history={history} todaySaved={todaySaved}
            onAddOrder={addOrder} onDeleteOrder={deleteOrder} onClearOrders={clearOrders}
            onAddTracker={addTracker} onDeleteTracker={deleteTracker} onClearTrackers={clearTrackers}
            onSaveDay={saveDay} onDeleteHistory={deleteHistory} password={password} onChangePassword={changePassword} theme={theme} />
      }
    </div>
  )
}
