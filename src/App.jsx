import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, Package, Inbox, Users, UserRound, LogOut, Search, Plus, Pencil, Trash2,
  CheckCircle2, Clock3, MessageCircle, Mail, X, Menu, RefreshCw, AlertCircle,
  ExternalLink, ArrowLeft, Sparkles, ChevronRight, Eye, EyeOff, ImagePlus, Loader2, Star
} from 'lucide-react'
import { supabase } from './lib/supabase'
import { uploadProductImage, removeProductImage } from './lib/productImages'

const categories = ['Hand-Painted', 'Carved Wood', 'Lacquer', 'Faith & Seasonal', 'Organisers', 'Home & Gifts']
const starterProducts = [
  ['Hand-Painted Wooden Box','Hand-Painted','Colourful floral box for keepsakes, jewellery and gifting'],
  ['Hand-Painted Serving Tray','Hand-Painted','Painted tray for coffee tables, dressing tables and entertaining'],
  ['Wooden Compartment Storage Box','Carved Wood','Compartment box for tea, accessories and keepsakes'],
  ['Hand-Painted Candle Holders','Hand-Painted','Tabletop and shelf decoration'],
  ['Decorative Hand-Painted Plates','Hand-Painted','Floral plates for decorative wall displays'],
  ['Carved Wooden Tissue Box Cover','Carved Wood','A useful tabletop accessory'],
  ['Carved Wooden Photo Frame','Carved Wood','Family photos and gifting'],
  ['Decorative Wooden Table Lamp','Carved Wood','For living rooms and bedrooms'],
  ['Carved Wooden Wall Shelf','Carved Wood','Display and storage'],
  ['Painted Wooden Bowl','Hand-Painted','Coffee-table styling and small-item storage'],
  ['Hand-Painted Wooden Coaster Set','Hand-Painted','Coasters with holder for everyday dining and host gifts'],
  ['Wooden Christian Cross','Faith & Seasonal','Faith-inspired wall décor and gifts'],
  ['Bible Verse Tabletop Plaque','Faith & Seasonal','Faith-inspired shelf décor and gifting'],
  ['Wooden Nativity Set','Faith & Seasonal','Christmas display'],
  ['Christmas Ornaments','Faith & Seasonal','Seasonal tree decoration'],
  ['Wooden Christmas Sign','Faith & Seasonal','Door, wall and entryway decoration'],
  ['Easter Bunny Decoration','Faith & Seasonal','Spring and Easter displays'],
  ['Halloween Pumpkin Décor','Faith & Seasonal','Seasonal tabletop decoration'],
  ['Thanksgiving Centerpiece','Faith & Seasonal','Autumn dining and mantel styling'],
  ['Decorative Heart Ornament','Faith & Seasonal','Valentine’s Day, anniversaries and gifts'],
  ['Pen Holder','Organisers','Desk décor and stationery storage'],
  ['Desk Organizer','Organisers','Home office and study tables'],
  ['Letter Rack','Organisers','Entryway organization'],
  ['Jewelry Stand','Organisers','Dressing-table organization'],
  ['Ring Dish','Organisers','Small gift and accessory holder'],
  ['Napkin Holder','Organisers','Everyday dining'],
  ['Decorative Lanterns','Home & Gifts','Ambient lighting and seasonal styling'],
  ['Wooden Table Signs','Home & Gifts','Everyday home styling'],
  ['Wooden Wall Art','Home & Gifts','Botanical, geometric and floral displays'],
  ['Decorative Mirror','Home & Gifts','Bedroom and entryway décor'],
  ['Wooden Clock','Home & Gifts','Everyday wall decoration'],
  ['Decorative Bookends','Home & Gifts','Bookshelves and office décor'],
  ['Plant Stand','Home & Gifts','Indoor plant display'],
  ['Incense Holder','Home & Gifts','Decorative and functional use'],
  ['Small Decorative Figurines','Home & Gifts','Shelves, desks and gifts'],
  ['Personalized Name Plaque','Home & Gifts','Housewarming and family gifts'],
  ['Wooden Serving Board','Home & Gifts','Kitchen and host gifts']
]
const money = (n) => n == null || n === '' ? '—' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
const date = (v) => v ? new Date(v).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : '—'

function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [configError, setConfigError] = useState(!supabase)
  const [tab, setTab] = useState('Dashboard')
  const [products, setProducts] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [team, setTeam] = useState([])
  const [customers, setCustomers] = useState([])
  const [customersError, setCustomersError] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [importing, setImporting] = useState(null)

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return }
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setAuthReady(true) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => subscription.unsubscribe()
  }, [])

  async function loadData() {
    if (!supabase || !session) return
    setLoading(true); setError('')
    const [p,e,t,cu] = await Promise.all([
      supabase.from('products').select('*').order('created_at',{ascending:false}),
      supabase.from('enquiries').select('*').order('created_at',{ascending:false}),
      supabase.from('profiles').select('*').in('role',['admin','staff']).order('created_at',{ascending:false}),
      supabase.from('profiles').select('*').eq('role','customer').order('created_at',{ascending:false}).limit(5000)
    ])
    const firstError = p.error || e.error || t.error
    if (firstError) setError(firstError.message)
    setProducts(p.data || []); setEnquiries(e.data || []); setTeam(t.data || [])
    setCustomers(cu.data || []); setCustomersError(cu.error ? cu.error.message : '')
    setLoading(false)
  }
  useEffect(() => { loadData() }, [session])
  const [myRole, setMyRole] = useState(null)
  useEffect(() => {
    if (!supabase || !session) { setMyRole(null); return }
    let live = true
    supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle().then(({data}) => { if (live) setMyRole(data?.role || 'none') })
    return () => { live = false }
  }, [session?.user?.id])

  async function signIn(email, password) {
    setError('')
    const {error} = await supabase.auth.signInWithPassword({email,password})
    if (error) setError(error.message)
  }
  async function signOut() { await supabase.auth.signOut(); setSession(null); setProducts([]); setEnquiries([]); setTeam([]); setCustomers([]) }

  const filteredProducts = useMemo(() => products.filter(p =>
    `${p.name} ${p.category} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'All' || (filter === 'Visible' ? p.visible : !p.visible))
  ), [products, search, filter])
  const filteredEnquiries = useMemo(() => enquiries.filter(e =>
    `${e.name || ''} ${e.email || ''} ${e.phone || ''} ${e.product_name || ''} ${e.message || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'All' || e.status === filter)
  ), [enquiries, search, filter])

  const dbHint = (msg='') => /column|schema cache/i.test(msg) && /images|is_best_seller/.test(msg)
    ? 'Database needs one update: run supabase/products-gallery-bestseller.sql in Supabase SQL Editor, then try again.' : msg
  async function saveProduct(form) {
    const images = form.images.filter(Boolean)
    const payload = {name:form.name.trim(), category:form.category, description:form.description.trim(), image_url:images[0] || null, images, price:form.price === '' ? null : Number(form.price), visible:form.visible, is_best_seller:!!form.is_best_seller}
    const result = form.id
      ? await supabase.from('products').update(payload).eq('id',form.id).select().single()
      : await supabase.from('products').insert(payload).select().single()
    if (result.error) throw new Error(dbHint(result.error.message))
    const old = products.find(p => p.id === form.id)
    if (old) {
      const keep = new Set(images)
      ;[...(old.images || []), old.image_url].filter(u => u && !keep.has(u)).forEach(removeProductImage)
    }
    setNotice(form.id ? 'Product updated.' : 'Product added.'); setModal(null); await loadData()
  }
  async function toggleBest(p) {
    const {error} = await supabase.from('products').update({is_best_seller:!p.is_best_seller}).eq('id',p.id)
    if (error) setError(dbHint(error.message)); else { setNotice(p.is_best_seller ? `“${p.name}” removed from Best Sellers.` : `“${p.name}” added to Best Sellers.`); await loadData() }
  }
  async function toggleVisible(p) {
    const {error} = await supabase.from('products').update({visible:!p.visible}).eq('id',p.id)
    if (error) setError(error.message); else { setNotice(p.visible ? `“${p.name}” hidden from the website.` : `“${p.name}” is now visible on the website.`); await loadData() }
  }
  async function deleteProduct(p) {
    if (!confirm(`Delete “${p.name}”? This cannot be undone.`)) return
    const {error} = await supabase.from('products').delete().eq('id',p.id)
    if (error) setError(error.message); else { new Set([...(p.images || []), p.image_url].filter(Boolean)).forEach(removeProductImage); setNotice('Product deleted.'); await loadData() }
  }
  async function updateEnquiry(id, changes) {
    const {error} = await supabase.from('enquiries').update(changes).eq('id',id)
    if (error) setError(error.message); else { setNotice('Enquiry updated.'); await loadData() }
  }
  async function createStaff(form) {
    const {data:{session:current}} = await supabase.auth.getSession()
    const {data,error} = await supabase.functions.invoke('create-staff',{body:{email:form.email,password:form.password,full_name:form.full_name,role:form.role},headers:{Authorization:`Bearer ${current.access_token}`}})
    if (error) throw error
    if (data?.error) throw new Error(data.error)
    setNotice('Team account created.'); setModal(null); await loadData()
  }
  async function importCatalogue() {
    if (importing) return
    let manifest
    try { manifest = await (await fetch('/seed/manifest.json')).json() } catch { setError('Could not load the catalogue files (public/seed).'); return }
    const live = manifest.filter(m => m.visible).length
    if (!confirm(`Import ${manifest.length} products, each with 4 photos?\n\n${live} Kanz Decor products are added as visible.\n${manifest.length - live} reference/seasonal items are added as HIDDEN drafts.\n\nProducts that already exist (same name) are not duplicated: they just get the missing photos, and their Visible/Hidden setting is not changed.\nThis can take a few minutes. Keep this tab open.`)) return
    setError(''); setNotice('')
    const {data:existing,error:checkError} = await supabase.from('products').select('id,name,image_url,images')
    if (checkError) { setError(dbHint(checkError.message)); return }
    const byName = new Map((existing || []).map(x => [x.name, x]))
    const upload = async (file) => {
      const blob = await (await fetch(`/seed/${file}`)).blob()
      return uploadProductImage(new File([blob], file, {type:'image/webp'}))
    }
    let added = 0, updated = 0, skipped = 0, failed = 0, lastError = ''
    for (let i = 0; i < manifest.length; i++) {
      const m = manifest[i]
      setImporting({done:i, total:manifest.length})
      const have = byName.get(m.name)
      const extra = m.extra || []
      const haveCount = have ? (have.images?.length || (have.image_url ? 1 : 0)) : 0
      // already complete, or the team has built their own gallery: leave it alone
      if (have && (haveCount > 1 || (have.image_url && !extra.length))) { skipped++; continue }
      try {
        const cover = have?.image_url || await upload(m.file)
        const more = await Promise.all(extra.map(upload))
        const images = [cover, ...more]
        if (have) {
          const {error} = await supabase.from('products').update({image_url:cover, images}).eq('id',have.id)
          if (error) throw new Error(dbHint(error.message))
          updated++
        } else {
          const {error} = await supabase.from('products').insert({name:m.name,category:m.category,description:m.description,image_url:cover,images,visible:m.visible})
          if (error) throw new Error(dbHint(error.message))
          added++
        }
      } catch (e) { failed++; lastError = e.message || String(e) }
    }
    setImporting(null)
    setNotice(`Import finished: ${added} added, ${updated} existing products updated with photos, ${skipped} skipped${failed ? `, ${failed} failed` : ''}.`)
    if (failed) setError(`Some items failed: ${lastError}`)
    await loadData()
  }
  async function seedProducts() {
    const {data:existing,error:checkError} = await supabase.from('products').select('name')
    if (checkError) { setError(checkError.message); return }
    const have = new Set((existing || []).map(x => x.name))
    const missing = starterProducts.filter(([name]) => !have.has(name)).map(([name,category,description]) => ({name,category,description,visible:true}))
    if (!missing.length) { setNotice('Starter catalogue is already added.'); return }
    const {error} = await supabase.from('products').insert(missing)
    if (error) setError(error.message); else { setNotice(`${missing.length} starter products added.`); await loadData() }
  }

  if (!authReady) return <Splash />
  if (configError) return <SetupScreen />
  if (!session) return <Login onLogin={signIn} error={error} clearError={() => setError('')} />
  if (myRole === null) return <Splash />
  if (myRole !== 'admin' && myRole !== 'staff') return <NoAccess onSignOut={signOut} />
  const nav = [
    {name:'Dashboard',icon:LayoutDashboard},{name:'Products',icon:Package},{name:'Enquiries',icon:Inbox},{name:'Customers',icon:UserRound},{name:'Team',icon:Users}
  ]
  const title = tab === 'Dashboard' ? 'Welcome back' : tab
  return <div className="min-h-screen bg-ivory md:flex">
    {mobileNav && <button aria-label="Close menu" onClick={()=>setMobileNav(false)} className="fixed inset-0 z-30 bg-cocoa/40 md:hidden" />}
    <aside className={`${mobileNav?'translate-x-0':'-translate-x-full'} fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-gold/20 bg-white p-6 transition-transform md:static md:translate-x-0`}>
      <div className="mb-10 flex items-center justify-between">
        <div><div className="font-serif text-3xl font-semibold tracking-wide text-cocoa">KANZ <span className="text-gold">DECOR</span></div><div className="mt-1 text-[10px] font-semibold tracking-[.28em] text-gold">ELEVATE YOUR SPACE</div></div>
        <button className="md:hidden" onClick={()=>setMobileNav(false)}><X size={20}/></button>
      </div>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.22em] text-stone-400">Workspace</div>
      <nav className="space-y-1">{nav.map(item=><button key={item.name} onClick={()=>{setTab(item.name);setFilter('All');setSearch('');setMobileNav(false)}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${tab===item.name?'bg-cocoa text-white shadow-sm':'text-stone-600 hover:bg-ivory hover:text-cocoa'}`}><item.icon size={18}/>{item.name}{item.name==='Enquiries'&&enquiries.filter(e=>e.status==='New').length>0&&<span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-xs text-white">{enquiries.filter(e=>e.status==='New').length}</span>}</button>)}</nav>
      <div className="mt-auto rounded-2xl bg-ivory p-4"><div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-gold"/> Your storefront</div><p className="mb-3 text-xs leading-5 text-stone-500">Manage products, customers and every website enquiry.</p><a href="/" className="flex w-full items-center justify-center gap-2 rounded-xl bg-cocoa px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-golddk"><ArrowLeft size={14}/> Back to site</a></div>
      <button onClick={signOut} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-stone-500 hover:bg-red-50 hover:text-red-700"><LogOut size={18}/> Sign out</button>
    </aside>
    <main className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gold/15 bg-ivory/90 px-5 py-4 backdrop-blur md:px-10">
        <div className="flex items-center gap-3"><button className="md:hidden" onClick={()=>setMobileNav(true)}><Menu/></button><div><div className="font-serif text-2xl font-semibold md:text-3xl">{title}</div><div className="mt-1 text-xs text-stone-500">{new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div></div>
        <div className="flex items-center gap-3"><button onClick={loadData} title="Refresh data" className="rounded-full border border-gold/30 bg-white p-2.5 text-stone-600 hover:text-golddk"><RefreshCw size={16}/></button><div className="hidden h-9 w-9 items-center justify-center rounded-full bg-cocoa text-sm font-bold text-white sm:flex">{(session.user.email||'K').slice(0,1).toUpperCase()}</div></div>
      </header>
      <div className="mx-auto max-w-[1500px] px-5 py-7 md:px-10 md:py-9">
        {error&&<Notice type="error" text={error} onClose={()=>setError('')}/>}
        {notice&&<Notice type="success" text={notice} onClose={()=>setNotice('')}/>}
        {loading&&<div className="mb-4 flex items-center gap-2 text-sm text-stone-500"><RefreshCw size={14} className="animate-spin"/> Syncing with Supabase…</div>}
        {tab==='Dashboard'&&<Dashboard products={products} enquiries={enquiries} customers={customers} setTab={setTab} setModal={setModal}/>}
        {tab==='Products'&&<ProductsPage products={filteredProducts} allProducts={products} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} setModal={setModal} deleteProduct={deleteProduct} seedProducts={seedProducts} importCatalogue={importCatalogue} importing={importing} toggleBest={toggleBest} toggleVisible={toggleVisible}/>}
        {tab==='Enquiries'&&<EnquiriesPage enquiries={filteredEnquiries} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} updateEnquiry={updateEnquiry}/>}
        {tab==='Customers'&&<CustomersPage customers={customers} error={customersError} search={search} setSearch={setSearch}/>}
        {tab==='Team'&&<TeamPage team={team} setModal={setModal} session={session}/>}
      </div>
    </main>
    {modal?.type==='product'&&<ProductModal product={modal.product} onClose={()=>setModal(null)} onSave={saveProduct}/>}
    {modal?.type==='staff'&&<StaffModal onClose={()=>setModal(null)} onSave={createStaff}/>}
  </div>
}

function NoAccess({onSignOut}){return <div className="grid min-h-screen place-items-center bg-ivory p-5"><div className="w-full max-w-md rounded-3xl border border-gold/20 bg-white p-8 text-center shadow-sm"><h1 className="font-serif text-3xl font-semibold text-cocoa">No admin access</h1><p className="mt-3 text-sm text-stone-600">This account is a customer account, so it cannot open the admin panel. Sign out and log in with a team account.</p><div className="mt-6 flex justify-center gap-3"><a href="/" className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold">Go to website</a><button onClick={onSignOut} className="rounded-xl bg-cocoa px-5 py-3 text-sm font-semibold text-white">Sign out</button></div></div></div>}
function Splash(){return <div className="grid min-h-screen place-items-center bg-ivory"><div className="text-center"><div className="font-serif text-4xl">KANZ <span className="text-gold">DECOR</span></div><p className="mt-3 text-sm text-stone-500">Loading your workspace…</p></div></div>}
function SetupScreen(){return <div className="grid min-h-screen place-items-center bg-ivory p-5"><div className="w-full max-w-lg rounded-3xl border border-gold/20 bg-white p-8 shadow-sm"><div className="font-serif text-3xl font-semibold">KANZ <span className="text-gold">DECOR</span></div><h1 className="mt-6 text-xl font-bold">Connect your Supabase project</h1><p className="mt-2 text-sm leading-6 text-stone-600">Create <code className="rounded bg-stone-100 px-1">.env.local</code> in the project root and add your Supabase Project URL and public publishable/anon key. Restart the dev server after saving.</p><pre className="mt-4 overflow-auto rounded-xl bg-cocoa p-4 text-xs leading-6 text-white">VITE_SUPABASE_URL=https://your-project.supabase.co{'\n'}VITE_SUPABASE_ANON_KEY=your-public-key</pre><p className="mt-4 text-xs text-stone-500">Only public browser keys belong here. Never add a service-role or secret key to this file.</p></div></div>}
function Login({onLogin,error,clearError}) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [show,setShow]=useState(false)
  async function submit(e){e.preventDefault();setBusy(true);await onLogin(email,password);setBusy(false)}
  return <div className="grid min-h-screen bg-ivory lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-cocoa p-12 text-ivory lg:flex lg:flex-col lg:justify-between"><div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/30"/><div className="absolute -bottom-28 -left-16 h-96 w-96 rounded-full border border-gold/30"/><div className="relative"><div className="font-serif text-4xl tracking-wide">KANZ <span className="text-gold">DECOR</span></div><div className="mt-2 text-[10px] tracking-[.35em] text-gold">ELEVATE YOUR SPACE</div></div><div className="relative max-w-lg"><div className="mb-5 h-px w-16 bg-gold"/><h1 className="font-serif text-6xl leading-[1.06]">Beautiful spaces.<br/><i className="font-medium text-gold">Thoughtfully curated.</i></h1><p className="mt-6 max-w-md text-sm leading-7 text-ivory/65">Your private workspace for products, enquiries and the people behind Kanz Decor.</p></div><div className="relative text-xs text-ivory/40">© {new Date().getFullYear()} Kanz Decor</div></div>
    <div className="flex items-center justify-center p-5 sm:p-10"><form onSubmit={submit} className="w-full max-w-md"><div className="mb-8 lg:hidden"><div className="font-serif text-3xl">KANZ <span className="text-gold">DECOR</span></div><p className="mt-1 text-[10px] tracking-[.25em] text-gold">ELEVATE YOUR SPACE</p></div><span className="text-xs font-bold uppercase tracking-[.2em] text-gold">Admin workspace</span><h2 className="mt-3 font-serif text-4xl font-semibold">Welcome back</h2><p className="mt-2 text-sm text-stone-500">Sign in to manage your storefront.</p>
    {error&&<div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}<button type="button" onClick={clearError} className="float-right"><X size={15}/></button></div>}
    <label className="mt-7 block text-sm font-semibold">Email address</label><input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@kanzdecor.com" className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"/>
    <label className="mt-5 block text-sm font-semibold">Password</label><div className="relative mt-2"><input type={show?'text':'password'} required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 pr-12 outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"/><button type="button" onClick={()=>setShow(!show)} className="absolute right-4 top-3.5 text-stone-400">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
    <button disabled={busy} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-cocoa px-4 py-3.5 text-sm font-bold text-white transition hover:bg-golddk disabled:opacity-60">{busy?'Signing in…':'Sign in'}<ChevronRight size={17}/></button><p className="mt-5 text-center text-xs leading-5 text-stone-400">Access is restricted to authorised Kanz Decor team members.</p></form></div>
  </div>
}
function Notice({type,text,onClose}){return <div className={`mb-5 flex items-start gap-3 rounded-xl border p-3 text-sm ${type==='error'?'border-red-200 bg-red-50 text-red-800':'border-emerald-200 bg-emerald-50 text-emerald-800'}`}><span className="mt-0.5">{type==='error'?<AlertCircle size={16}/>:<CheckCircle2 size={16}/>}</span><span className="flex-1">{text}</span><button onClick={onClose}><X size={15}/></button></div>}
function Stat({label,value,icon:Icon,sub}){return <div className="rounded-2xl border border-gold/15 bg-white p-5 md:p-6"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-stone-500">{label}</p><div className="mt-3 font-serif text-4xl font-semibold">{value}</div></div><div className="rounded-xl bg-ivory p-3 text-golddk"><Icon size={20}/></div></div><p className="mt-3 text-xs text-stone-400">{sub}</p></div>}
function Dashboard({products,enquiries,customers,setTab,setModal}) {
  const fresh=enquiries.filter(e=>e.status==='New')
  const recent=enquiries.slice(0,5)
  return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">Here’s what’s happening with your store.</p><h2 className="mt-1 font-serif text-3xl font-semibold">Your overview</h2></div><button onClick={()=>setModal({type:'product'})} className="flex items-center gap-2 rounded-xl bg-cocoa px-4 py-3 text-sm font-semibold text-white hover:bg-golddk"><Plus size={17}/> Add product</button></div>
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><Stat label="Registered customers" value={customers.length} icon={UserRound} sub="Accounts created on the website"/><Stat label="Total products" value={products.length} icon={Package} sub={`${products.filter(p=>p.visible).length} visible on storefront`}/><Stat label="New enquiries" value={fresh.length} icon={Inbox} sub="Awaiting your response"/><Stat label="Total enquiries" value={enquiries.length} icon={MessageCircle} sub="Website form submissions"/><Stat label="Resolved" value={enquiries.filter(e=>e.status==='Resolved').length} icon={CheckCircle2} sub="Marked as resolved"/></div>
  <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]"><section className="rounded-2xl border border-gold/15 bg-white p-5 md:p-6"><div className="flex items-center justify-between"><div><h3 className="font-serif text-2xl font-semibold">Recent enquiries</h3><p className="mt-1 text-xs text-stone-500">Latest messages submitted through your website form</p></div><button onClick={()=>setTab('Enquiries')} className="text-xs font-bold text-golddk">View all →</button></div>{recent.length?<div className="mt-5 divide-y divide-stone-100">{recent.map(e=><div key={e.id} className="flex items-center gap-3 py-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory font-serif text-lg">{(e.name||'?').slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{e.name||'Unnamed visitor'}</p><p className="truncate text-xs text-stone-500">{e.product_name||e.subject||e.message||'General enquiry'}</p></div><div className="text-right"><Status status={e.status}/><p className="mt-1 text-[10px] text-stone-400">{date(e.created_at)}</p></div></div>)}</div>:<Empty icon={Inbox} title="No enquiries yet" text="Website form submissions will appear here."/>}</section>
  <section className="rounded-2xl border border-gold/15 bg-white p-5 md:p-6"><h3 className="font-serif text-2xl font-semibold">Quick actions</h3><p className="mt-1 text-xs text-stone-500">Keep your store up to date</p><div className="mt-5 space-y-3"><QuickAction icon={Plus} title="Add a product" text="Create a new catalogue item" onClick={()=>setModal({type:'product'})}/><QuickAction icon={Package} title="Manage catalogue" text="Edit visibility, descriptions and prices" onClick={()=>setTab('Products')}/><QuickAction icon={Inbox} title="Review enquiries" text="Reply and update enquiry status" onClick={()=>setTab('Enquiries')}/><QuickAction icon={UserRound} title="View customers" text="See everyone who registered" onClick={()=>setTab('Customers')}/><QuickAction icon={Users} title="Manage team" text="View team profiles and add staff" onClick={()=>setTab('Team')}/></div><div className="mt-6 rounded-xl bg-ivory p-4"><p className="text-sm font-semibold">A quick note</p><p className="mt-1 text-xs leading-5 text-stone-500">WhatsApp conversations happen in WhatsApp and are not captured here. Only enquiries submitted through your website form are listed.</p></div></section></div></div>
}
function QuickAction({icon:Icon,title,text,onClick}){return <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl border border-stone-100 p-3 text-left hover:border-gold/40 hover:bg-ivory"><span className="rounded-lg bg-ivory p-2 text-golddk"><Icon size={17}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span><span className="mt-0.5 block text-xs text-stone-500">{text}</span></span><ChevronRight size={16} className="text-stone-400"/></button>}
function ProductsPage({products,allProducts,search,setSearch,filter,setFilter,setModal,deleteProduct,seedProducts,importCatalogue,importing,toggleBest,toggleVisible}){return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">Manage your product catalogue</p><h2 className="mt-1 font-serif text-3xl font-semibold">Products <span className="text-lg font-normal text-stone-400">({allProducts.length})</span></h2></div><div className="flex flex-wrap gap-2"><button onClick={importCatalogue} disabled={!!importing} className="flex items-center gap-2 rounded-xl border border-gold/40 bg-white px-4 py-3 text-sm font-semibold text-golddk hover:bg-cream disabled:opacity-60">{importing?<><Loader2 size={15} className="animate-spin"/> Importing {importing.done}/{importing.total}…</>:'Import catalogue with photos'}</button><button onClick={seedProducts} className="rounded-xl border border-gold/40 bg-white px-4 py-3 text-sm font-semibold text-golddk hover:bg-cream">Add starter catalogue</button><button onClick={()=>setModal({type:'product'})} className="flex items-center gap-2 rounded-xl bg-cocoa px-4 py-3 text-sm font-semibold text-white hover:bg-golddk"><Plus size={17}/> Add product</button></div></div>
  <div className="mb-5 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search size={17} className="absolute left-3.5 top-3.5 text-stone-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-gold"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-gold"><option>All</option><option>Visible</option><option>Hidden</option></select></div>
  {products.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map(p=><article key={p.id} className="overflow-hidden rounded-2xl border border-gold/15 bg-white"><div className="relative aspect-[16/9] bg-gradient-to-br from-cream to-ivory">{p.image_url?<img src={p.image_url} alt={p.name} className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center"><span className="font-serif text-6xl text-gold/50">K</span></div>}<button type="button" onClick={()=>toggleVisible(p)} title={p.visible?'Click to hide from website':'Click to show on website'} className={`absolute left-3 top-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${p.visible?'bg-emerald-50 text-emerald-700 hover:bg-emerald-100':'bg-stone-100 text-stone-500 hover:bg-amber-50 hover:text-golddk'}`}>{p.visible?<Eye size={11}/>:<EyeOff size={11}/>}{p.visible?'Visible':'Hidden · tap to show'}</button>{p.is_best_seller&&<span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold text-white">Best seller</span>}{(p.images?.length||0)>1&&<span className="absolute bottom-3 right-3 rounded-full bg-cocoa/70 px-2 py-0.5 text-[10px] font-bold text-white">{p.images.length} photos</span>}</div><div className="p-4"><div className="text-[10px] font-bold uppercase tracking-[.15em] text-gold">{p.category}</div><h3 className="mt-2 font-serif text-xl font-semibold">{p.name}</h3><p className="mt-1 min-h-10 text-xs leading-5 text-stone-500">{p.description||'No description added yet.'}</p><div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3"><span className="text-sm font-semibold">{money(p.price)}</span><div className="flex gap-1"><button onClick={()=>toggleVisible(p)} className={`rounded-lg p-2 hover:bg-ivory ${p.visible?'text-emerald-600':'text-stone-400 hover:text-golddk'}`} title={p.visible?'Hide from website':'Show on website'}>{p.visible?<Eye size={16}/>:<EyeOff size={16}/>}</button><button onClick={()=>toggleBest(p)} className={`rounded-lg p-2 hover:bg-ivory ${p.is_best_seller?'text-gold':'text-stone-400 hover:text-golddk'}`} title={p.is_best_seller?'Remove from Best Sellers':'Mark as Best Seller'}><Star size={16} className={p.is_best_seller?'fill-gold':''}/></button><button onClick={()=>setModal({type:'product',product:p})} className="rounded-lg p-2 text-stone-500 hover:bg-ivory hover:text-golddk" title="Edit"><Pencil size={16}/></button><button onClick={()=>deleteProduct(p)} className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 size={16}/></button></div></div></div></article>)}</div>:<Empty icon={Package} title="No products found" text={allProducts.length?'Try changing the search or filter.':'Add a product, or load the starter catalogue to get going.'}/>}</div>}
function Status({status}){const styles={New:'bg-blue-50 text-blue-700',Contacted:'bg-amber-50 text-amber-700',Resolved:'bg-emerald-50 text-emerald-700'};return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status]||'bg-stone-100 text-stone-600'}`}>{status||'New'}</span>}
function EnquiriesPage({enquiries,search,setSearch,filter,setFilter,updateEnquiry}){const [selected,setSelected]=useState(null);return <div><div className="mb-7"><p className="text-sm text-stone-500">Follow up with people interested in your products</p><h2 className="mt-1 font-serif text-3xl font-semibold">Enquiries <span className="text-lg font-normal text-stone-400">({enquiries.length})</span></h2></div><div className="mb-5 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search size={17} className="absolute left-3.5 top-3.5 text-stone-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, email, phone or product…" className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-gold"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-gold"><option>All</option><option>New</option><option>Contacted</option><option>Resolved</option></select></div>
  <div className="overflow-hidden rounded-2xl border border-gold/15 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-ivory text-[10px] uppercase tracking-[.15em] text-stone-500"><tr><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Product / message</th><th className="px-5 py-4">Received</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Action</th></tr></thead><tbody className="divide-y divide-stone-100">{enquiries.map(e=><tr key={e.id} className="hover:bg-ivory/40"><td className="px-5 py-4"><div className="font-semibold text-sm">{e.name||'Unnamed visitor'}</div><div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500">{e.email&&<span className="inline-flex items-center gap-1"><Mail size={12}/>{e.email}</span>}{e.phone&&<span>{e.phone}</span>}</div></td><td className="max-w-xs px-5 py-4"><div className="text-sm font-semibold">{e.product_name||e.subject||'General enquiry'}</div><div className="mt-1 truncate text-xs text-stone-500">{e.message||'—'}</div></td><td className="whitespace-nowrap px-5 py-4 text-xs text-stone-500">{date(e.created_at)}</td><td className="px-5 py-4"><Status status={e.status}/></td><td className="px-5 py-4"><button onClick={()=>setSelected(e)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-semibold hover:border-gold hover:text-golddk">Details</button></td></tr>)}</tbody></table></div>{!enquiries.length&&<Empty icon={Inbox} title="No enquiries found" text="Website form submissions will appear here. WhatsApp conversations are not recorded in this dashboard."/>}</div>
  {selected&&<div className="fixed inset-0 z-50 grid place-items-center bg-cocoa/50 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><div className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-gold">Enquiry details</div><h3 className="mt-2 font-serif text-2xl font-semibold">{selected.name||'Unnamed visitor'}</h3></div><button onClick={()=>setSelected(null)}><X/></button></div><div className="mt-5 grid gap-3 rounded-xl bg-ivory p-4 text-sm sm:grid-cols-2"><div><div className="text-xs text-stone-500">Email</div><div className="mt-1 break-all">{selected.email||'—'}</div></div><div><div className="text-xs text-stone-500">Phone</div><div className="mt-1">{selected.phone||'—'}</div></div><div><div className="text-xs text-stone-500">Product</div><div className="mt-1">{selected.product_name||'—'}</div></div><div><div className="text-xs text-stone-500">Received</div><div className="mt-1">{date(selected.created_at)}</div></div></div><div className="mt-5"><div className="text-xs font-bold uppercase tracking-wider text-stone-500">Message</div><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{selected.message||'No message provided.'}</p></div>{selected.admin_notes&&<div className="mt-4"><div className="text-xs font-bold uppercase tracking-wider text-stone-500">Admin notes</div><p className="mt-2 whitespace-pre-wrap text-sm">{selected.admin_notes}</p></div>}<div className="mt-6 flex flex-wrap gap-2">{['New','Contacted','Resolved'].map(s=><button key={s} onClick={async()=>{await updateEnquiry(selected.id,{status:s});setSelected({...selected,status:s})}} className={`rounded-xl border px-4 py-2 text-xs font-bold ${selected.status===s?'border-cocoa bg-cocoa text-white':'border-stone-200 hover:border-gold'}`}>Mark {s}</button>)}{selected.email&&<a href={`mailto:${selected.email}`} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-white">Reply by email <Mail size={14}/></a>}</div></div></div>}</div>}
function CustomersPage({customers,error,search,setSearch}){
  const q=search.trim().toLowerCase()
  const list=customers.filter(c=>!q||`${c.full_name||''} ${c.email||''} ${c.phone||''} ${c.address||''}`.toLowerCase().includes(q))
  const digits=v=>(v||'').replace(/\D/g,'')
  function exportCsv(){
    const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`
    const rows=[['Name','Mobile','Email','Address','Joined'],...list.map(c=>[c.full_name,c.phone,c.email,c.address,c.created_at?new Date(c.created_at).toLocaleDateString():''])]
    const blob=new Blob(['\ufeff'+rows.map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv;charset=utf-8'})
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kanz-decor-customers.csv';a.click();URL.revokeObjectURL(a.href)
  }
  return <div>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">Everyone who created an account on your website</p><h2 className="mt-1 font-serif text-3xl font-semibold">Customers <span className="text-lg font-normal text-stone-400">({customers.length})</span></h2></div>
      <div className="flex w-full flex-wrap gap-3 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, mobile, email, address…" className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-9 pr-3 text-sm outline-none focus:border-gold"/></div><button onClick={exportCsv} disabled={!list.length} className="rounded-xl border border-gold/30 bg-white px-4 py-3 text-sm font-semibold text-golddk hover:bg-cream disabled:opacity-50">Download CSV</button></div></div>
    {error&&<div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong>Customers can’t be loaded yet.</strong> Run <code>supabase/customer-setup.sql</code> in the Supabase SQL Editor, then press refresh. <span className="text-amber-700">({error})</span></div>}
    {list.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(c=><div key={c.id} className="rounded-2xl border border-gold/15 bg-white p-5">
      <div className="flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ivory font-serif text-xl">{(c.full_name||c.email||'?').slice(0,1).toUpperCase()}</div><div className="min-w-0"><p className="truncate font-semibold">{c.full_name||'No name'}</p><p className="text-xs text-stone-500">Joined {c.created_at?new Date(c.created_at).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'—'}</p></div></div>
      <dl className="mt-4 space-y-2 text-sm"><div className="flex gap-2"><dt className="w-16 shrink-0 text-stone-400">Mobile</dt><dd className="min-w-0 break-words">{c.phone?<><a href={`tel:${c.phone}`} className="font-medium hover:text-golddk">{c.phone}</a> <a href={`https://wa.me/${digits(c.phone)}`} target="_blank" rel="noopener" className="ml-1 text-xs font-bold text-emerald-700">WhatsApp</a></>:'—'}</dd></div>
      <div className="flex gap-2"><dt className="w-16 shrink-0 text-stone-400">Email</dt><dd className="min-w-0 break-all">{c.email?<a href={`mailto:${c.email}`} className="hover:text-golddk">{c.email}</a>:'—'}</dd></div>
      <div className="flex gap-2"><dt className="w-16 shrink-0 text-stone-400">Address</dt><dd className="min-w-0 whitespace-pre-line break-words">{c.address||'—'}</dd></div></dl></div>)}</div>
    :<div className="rounded-2xl border border-gold/15 bg-white"><Empty icon={UserRound} title={customers.length?'No customers match your search':'No customers yet'} text="When visitors create an account on your website, they appear here with their name, mobile number, email and address."/></div>}
  </div>
}
function TeamPage({team,setModal,session}){return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">People with access to the admin workspace</p><h2 className="mt-1 font-serif text-3xl font-semibold">Team <span className="text-lg font-normal text-stone-400">({team.length})</span></h2></div><button onClick={()=>setModal({type:'staff'})} className="flex items-center gap-2 rounded-xl bg-cocoa px-4 py-3 text-sm font-semibold text-white hover:bg-golddk"><Plus size={17}/> Create team login</button></div><div className="mb-5 rounded-xl border border-gold/20 bg-cream/60 p-4 text-sm leading-6 text-stone-700"><strong>Secure account creation:</strong> team accounts are created by a server-side Supabase Edge Function. Deploy the function and set its server secret before using this action. Never expose the service-role key in the browser.</div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{team.map(u=><div key={u.id} className="flex items-center gap-4 rounded-2xl border border-gold/15 bg-white p-5"><div className="grid h-12 w-12 place-items-center rounded-full bg-ivory font-serif text-xl">{(u.full_name||u.email||'?').slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate font-semibold">{u.full_name||'Team member'}</div><div className="mt-1 truncate text-xs text-stone-500">{u.email||u.id}</div><div className="mt-2 inline-flex rounded-full bg-ivory px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-golddk">{u.role||'staff'}</div></div></div>)}{!team.length&&<div className="col-span-full"><Empty icon={Users} title="Team profiles not available" text={`Signed in as ${session.user.email}. Profiles appear after your admin profile is created in Supabase.`}/></div>}</div></div>}
function Empty({icon:Icon,title,text}){return <div className="grid min-h-52 place-items-center p-8 text-center"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ivory text-golddk"><Icon size={22}/></div><h3 className="mt-4 font-serif text-xl font-semibold">{title}</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-stone-500">{text}</p></div></div>}
const MAX_IMAGES = 4
function GalleryUploader({images,onChange,onUploaded,onRemove,onBusy,onError}){
  const [busy,setBusy]=useState(false);const [drag,setDrag]=useState(false);const [showUrl,setShowUrl]=useState(false);const [urlText,setUrlText]=useState('')
  async function handle(fileList){
    const files=[...(fileList||[])].slice(0,MAX_IMAGES-images.length)
    if(!files.length)return
    setBusy(true);onBusy(true);onError('')
    const added=[]
    for(const f of files){try{added.push(await uploadProductImage(f))}catch(e){onError(e.message||'Image upload failed.')}}
    if(added.length){onUploaded(added);onChange([...images,...added])}
    setBusy(false);onBusy(false)
  }
  function makeCover(i){onChange([images[i],...images.filter((_,j)=>j!==i)])}
  function addUrl(){const u=urlText.trim();if(!u)return;if(images.length>=MAX_IMAGES){onError(`You can add up to ${MAX_IMAGES} images.`);return}onChange([...images,u]);setUrlText('')}
  const full=images.length>=MAX_IMAGES
  return <div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {images.map((src,i)=><div key={src+i} className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-ivory">
        <img src={src} alt={`Product image ${i+1}`} className="h-full w-full object-cover"/>
        {i===0&&<span className="absolute left-1.5 top-1.5 rounded-full bg-cocoa px-2 py-0.5 text-[10px] font-bold text-white">Cover</span>}
        <button type="button" onClick={()=>onRemove(i)} title="Remove" className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-700"><X size={13}/></button>
        {i!==0&&<button type="button" onClick={()=>makeCover(i)} className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-white/90 py-1 text-[10px] font-bold text-cocoa">Make cover</button>}
      </div>)}
      {!full&&<label onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);handle(e.dataTransfer.files)}} className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-center ${drag?'border-gold bg-cream':'border-stone-200 bg-ivory'}`}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-golddk">{busy?<Loader2 size={18} className="animate-spin"/>:<ImagePlus size={18}/>}</span>
        <span className="px-1 text-[11px] font-semibold">{busy?'Uploading…':'Add photos'}</span>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={e=>{handle(e.target.files);e.target.value=''}}/>
      </label>}
    </div>
    <p className="mt-2 text-xs text-stone-500">Up to {MAX_IMAGES} photos (JPG, PNG, WebP). The first one is the cover shown on cards. Saved to your Kanz Decor storage.</p>
    <button type="button" onClick={()=>setShowUrl(!showUrl)} className="mt-1 text-xs font-semibold text-golddk">{showUrl?'Hide image URL':'Or add an image by URL'}</button>
    {showUrl&&<div className="mt-2 flex gap-2"><input type="url" value={urlText} onChange={e=>setUrlText(e.target.value)} className="field" placeholder="https://…"/><button type="button" onClick={addUrl} className="rounded-xl border border-gold/40 px-4 text-sm font-semibold text-golddk">Add</button></div>}
  </div>
}
function ProductModal({product,onClose,onSave}){
  const initialImages=product?.images?.length?product.images:(product?.image_url?[product.image_url]:[])
  const [form,setForm]=useState({id:product?.id,name:product?.name||'',category:product?.category||categories[0],description:product?.description||'',images:initialImages,price:product?.price??'',visible:product?.visible??true,is_best_seller:product?.is_best_seller??false})
  const [busy,setBusy]=useState(false);const [uploading,setUploading]=useState(false);const [error,setError]=useState('')
  const [sessionUploads,setSessionUploads]=useState([])
  function update(k,v){setForm(f=>({...f,[k]:v}))}
  function removeAt(i){
    const url=form.images[i]
    // a photo uploaded in this same dialog is deleted right away; saved photos are cleaned up on save
    if(sessionUploads.includes(url)){removeProductImage(url);setSessionUploads(u=>u.filter(x=>x!==url))}
    update('images',form.images.filter((_,j)=>j!==i))
  }
  function cancel(){sessionUploads.forEach(removeProductImage);onClose()}
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await onSave(form)}catch(e){setError(e.message||'Could not save product.')}finally{setBusy(false)}}
  return <Modal title={product?'Edit product':'Add product'} onClose={cancel}><form onSubmit={submit} className="space-y-4">
    <Field label="Product photos"><GalleryUploader images={form.images} onChange={v=>update('images',v)} onUploaded={a=>setSessionUploads(u=>[...u,...a])} onRemove={removeAt} onBusy={setUploading} onError={setError}/></Field>
    <Field label="Product name"><input required value={form.name} onChange={e=>update('name',e.target.value)} className="field" placeholder="e.g. Hand-Painted Wooden Box"/></Field>
    <Field label="Category"><select value={form.category} onChange={e=>update('category',e.target.value)} className="field">{categories.map(c=><option key={c}>{c}</option>)}</select></Field>
    <Field label="Description"><textarea rows="4" value={form.description} onChange={e=>update('description',e.target.value)} className="field" placeholder="Describe the product…"/></Field>
    <Field label="Price in INR (optional)"><input type="number" min="0" step="1" value={form.price} onChange={e=>update('price',e.target.value)} className="field" placeholder="Leave blank to show “Price on request”"/></Field>
    <label className="flex items-center gap-3 rounded-xl bg-ivory p-3 text-sm"><input type="checkbox" checked={form.visible} onChange={e=>update('visible',e.target.checked)} className="accent-[#8F6513]"/> Visible on the public catalogue</label>
    <label className="flex items-center gap-3 rounded-xl bg-ivory p-3 text-sm"><input type="checkbox" checked={form.is_best_seller} onChange={e=>update('is_best_seller',e.target.checked)} className="accent-[#8F6513]"/> Show in “Best Sellers” on the home page</label>
    {error&&<p className="text-sm text-red-700">{error}</p>}
    <div className="flex gap-3 pt-2"><button type="button" onClick={cancel} className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-semibold">Cancel</button><button disabled={busy||uploading} className="flex-1 rounded-xl bg-cocoa px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?'Saving…':uploading?'Uploading photos…':'Save product'}</button></div>
  </form></Modal>
}
function StaffModal({onClose,onSave}){const [form,setForm]=useState({email:'',password:'',full_name:'',role:'staff'});const [busy,setBusy]=useState(false);const [error,setError]=useState('');function update(k,v){setForm(f=>({...f,[k]:v}))}async function submit(e){e.preventDefault();setBusy(true);setError('');try{await onSave(form)}catch(e){setError(e.message||'Could not create account.')}finally{setBusy(false)}}return <Modal title="Create team login" onClose={onClose}><form onSubmit={submit} className="space-y-4"><Field label="Full name"><input required value={form.full_name} onChange={e=>update('full_name',e.target.value)} className="field" placeholder="Team member name"/></Field><Field label="Email address"><input required type="email" value={form.email} onChange={e=>update('email',e.target.value)} className="field" placeholder="teammate@example.com"/></Field><Field label="Temporary password"><input required minLength="8" type="password" value={form.password} onChange={e=>update('password',e.target.value)} className="field" placeholder="At least 8 characters"/></Field><Field label="Role"><select value={form.role} onChange={e=>update('role',e.target.value)} className="field"><option value="staff">Staff</option><option value="admin">Admin</option></select></Field><p className="rounded-xl bg-ivory p-3 text-xs leading-5 text-stone-600">The account is created by the protected Edge Function. Share the temporary password privately and ask the team member to change it after signing in.</p>{error&&<p className="text-sm text-red-700">{error}</p>}<div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-semibold">Cancel</button><button disabled={busy} className="flex-1 rounded-xl bg-cocoa px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?'Creating…':'Create login'}</button></div></form></Modal>}
function Field({label,children}){return <label className="block"><span className="mb-1.5 block text-xs font-bold text-stone-600">{label}</span>{children}</label>}
function Modal({title,onClose,children}){return <div className="fixed inset-0 z-50 grid place-items-center bg-cocoa/50 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="max-h-[92vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><h3 className="font-serif text-2xl font-semibold">{title}</h3><button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-ivory hover:text-cocoa"><X/></button></div>{children}</div></div>}

export default App
