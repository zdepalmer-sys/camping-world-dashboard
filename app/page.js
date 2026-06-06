'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const ROLE_LABELS = {
  corporate_admin: 'Corporate Admin',
  regional_manager: 'Regional Manager',
  store_manager: 'Store Manager',
  sales_rep: 'Sales Rep',
}
const ROLE_PRIORITY = ['corporate_admin', 'regional_manager', 'store_manager', 'sales_rep']

export default function Page() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (loading) return <div className="center">Loading…</div>
  if (!session) return <Login />
  return <Dashboard user={session.user} />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setBusy(false)
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card fade-in">
        <div className="brand"><span className="brand-mark">▲</span><span>Camping World</span></div>
        <h1>Inventory Dashboard</h1>
        <p className="muted">Sign in with your store account.</p>
        <form onSubmit={signIn}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  )
}

function Dashboard({ user }) {
  const [memberships, setMemberships] = useState([])
  const [stores, setStores] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [posts, setPosts] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setErr('')
      try {
        const [m, s, v, p, pr] = await Promise.all([
          supabase.from('memberships').select('role, store_id, region_id').eq('user_id', user.id),
          supabase.from('stores').select('id, name, city, state, region_id').order('name'),
          supabase
            .from('vehicles')
            .select('id, year, make, model, price, status, store_id')
            .order('created_at', { ascending: false })
            .limit(200),
          supabase
            .from('posts')
            .select('id, posted_at, status, platform, vehicles ( year, make, model ), stores ( name ), profiles ( full_name )')
            .order('posted_at', { ascending: false })
            .limit(50),
          supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
        ])
        if (!active) return
        if (m.error) throw m.error
        if (s.error) throw s.error
        setMemberships(m.data || [])
        setStores(s.data || [])
        setVehicles(v.data || [])
        setPosts(p.data || [])
        setProfile(pr.data || null)
      } catch (e) {
        if (active) setErr(e.message || 'Failed to load data.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user.id])

  const roles = memberships.map((x) => x.role)
  const topRole = ROLE_PRIORITY.find((r) => roles.includes(r)) || null
  const roleLabel = topRole ? ROLE_LABELS[topRole] : 'No role yet'

  let scope = ''
  if (topRole === 'corporate_admin') scope = 'All stores'
  else if (topRole === 'regional_manager') scope = `${stores.length} store${stores.length === 1 ? '' : 's'} in your region`
  else if (stores.length) scope = stores.map((s) => s.name).join(', ')

  const activeCount = vehicles.filter((v) => v.status === 'active').length
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const postsThisWeek = posts.filter((p) => new Date(p.posted_at).getTime() >= weekAgo).length
  const showStoreColumn = stores.length > 1 || topRole === 'corporate_admin'

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">▲</span><span>Camping World</span></div>
        <div className="user-chip">
          <div className="user-meta">
            <strong>{profile?.full_name || user.email}</strong>
            <span className="role-pill">{roleLabel}</span>
          </div>
          <button className="ghost" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <main className="content">
        <div className="page-head fade-in">
          <h1>Dashboard</h1>
          <p className="muted">{scope}</p>
        </div>

        {err && <div className="error block">{err}</div>}

        {!loading && memberships.length === 0 && (
          <div className="error block">
            Your account has no role assigned yet, so there's nothing to show. Add a row in the
            <strong> memberships </strong> table in Supabase (the corporate_admin insert from setup).
          </div>
        )}

        {loading ? (
          <div className="muted">Loading your data…</div>
        ) : (
          <>
            <section className="stats">
              <Stat label="Stores in view" value={stores.length} />
              <Stat label="Active inventory" value={activeCount} />
              <Stat label="Total listings" value={posts.length} accent />
              <Stat label="Posted this week" value={postsThisWeek} />
            </section>

            {stores.length > 1 && (
              <Card title="Stores">
                <table>
                  <thead>
                    <tr><th>Store</th><th>Location</th></tr>
                  </thead>
                  <tbody>
                    {stores.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td className="muted">{[s.city, s.state].filter(Boolean).join(', ') || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}

            <Card title="Recent listings">
              {posts.length === 0 ? (
                <Empty text="No listings yet — they'll appear here as reps post inventory." />
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      {showStoreColumn && <th>Store</th>}
                      <th>Posted by</th>
                      <th>When</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((p) => (
                      <tr key={p.id}>
                        <td>{vehicleName(p.vehicles)}</td>
                        {showStoreColumn && <td className="muted">{p.stores?.name || '—'}</td>}
                        <td>{p.profiles?.full_name || '—'}</td>
                        <td className="muted">{timeAgo(p.posted_at)}</td>
                        <td><span className={`tag tag-${p.status}`}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>

            <Card title="Inventory">
              {vehicles.length === 0 ? (
                <Empty text="No inventory yet." />
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      {showStoreColumn && <th>Store</th>}
                      <th>Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.map((v) => (
                      <tr key={v.id}>
                        <td>{vehicleName(v)}</td>
                        {showStoreColumn && <td className="muted">{storeName(stores, v.store_id)}</td>}
                        <td>{v.price != null ? `$${Number(v.price).toLocaleString()}` : '—'}</td>
                        <td><span className={`tag tag-${v.status}`}>{v.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </>
        )}
      </main>
    </div>
  )
}

function Stat({ label, value, accent }) {
  return (
    <div className={`stat fade-in${accent ? ' stat-accent' : ''}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function Card({ title, children }) {
  return (
    <section className="card fade-in">
      <div className="card-head"><h2>{title}</h2></div>
      <div className="card-body">{children}</div>
    </section>
  )
}

function Empty({ text }) {
  return <div className="empty muted">{text}</div>
}

function vehicleName(v) {
  if (!v) return '—'
  return [v.year, v.make, v.model].filter(Boolean).join(' ') || '—'
}

function storeName(stores, id) {
  const s = stores.find((x) => x.id === id)
  return s ? s.name : '—'
}

function timeAgo(iso) {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.max(0, Math.round(diff / 60000))
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}
