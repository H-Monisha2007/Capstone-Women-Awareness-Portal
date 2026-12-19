import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from './api';
import { contactNumberHref, formatContactNumber, getResourceContactFields, getResourceFieldError } from './validation';

const categories = ["Women's Rights", 'Government Schemes', 'Helplines', 'Support Organizations'];
const categoryMeta = [
  { name:categories[0], code:'01', note:'Understand protections, equality and access to justice.' },
  { name:categories[1], code:'02', note:'Explore public programmes and benefit information.' },
  { name:categories[2], code:'03', note:'Find official contact routes and emergency support.' },
  { name:categories[3], code:'04', note:'Connect with institutions and support services.' }
];

function Header({ admin, logout }) {
  return <header className="topbar"><div className="shell navline">
    <Link to="/" className="wordmark"><span className="mark">W</span><span>WOMEN AWARENESS<span className="wordmark-sub">PORTAL / INDIA</span></span></Link>
    <nav><NavLink end to="/">Overview</NavLink><NavLink to="/resources">Resource library</NavLink>
      {admin ? <><NavLink to="/admin">Admin workspace</NavLink><button className="nav-logout" onClick={logout}>Sign out ↗</button></> : <NavLink className="admin-link" to="/admin/login">Admin sign in ↗</NavLink>}
    </nav>
  </div></header>;
}
function Eyebrow({ children }) { return <div className="eyebrow"><span/> {children}</div>; }
function VerificationBadge({ verified }) {
  return <span className={`verification-badge ${verified ? 'verified' : 'needs-review'}`}>{verified ? 'Verified' : 'Needs Review'}</span>;
}
function Home() {
  return <main>
    <section className="landing-hero"><div className="shell hero-grid">
      <div className="hero-copy"><Eyebrow>KNOWLEDGE IS A STARTING POINT</Eyebrow>
        <h1>Information.<br/><em>Access.</em> Agency.</h1>
        <p className="hero-lede">A thoughtfully organized place to explore women's rights, public schemes, helplines and support organizations.</p>
        <div className="hero-actions"><Link className="btn btn-dark" to="/resources">Explore the directory <span>↗</span></Link><a className="quiet-link" href="#categories">Browse categories ↓</a></div>
        <div className="hero-footnote"><span className="live-dot"/> PUBLIC INFORMATION DIRECTORY <span className="foot-divider"/> OPEN ACCESS</div>
      </div>
      <div className="hero-art" aria-label="Abstract editorial illustration">
        <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
        <div className="art-panel"><span className="art-index">FIELD GUIDE / 2026</span><div className="art-symbol">♀</div><div className="art-caption">KNOW YOUR<br/>OPTIONS.</div><div className="art-line"/></div>
        <div className="art-stamp">INFORM<br/>EMPOWER<br/>CONNECT</div>
        <div className="art-side-note">A RESOURCE FOR EVERY WOMAN</div>
      </div>
    </div></section>
    <section className="stats-strip"><div className="shell stats-inner"><div><strong>04</strong><span>RESOURCE AREAS</span></div><div><strong>OPEN</strong><span>PUBLIC ACCESS</span></div><div><strong>01</strong><span>OPEN DIRECTORY</span></div><p>Clear pathways to trusted information.</p></div></section>
    <section className="shell category-section" id="categories"><div className="section-top"><div><Eyebrow>THE DIRECTORY</Eyebrow><h2>Start with what<br/>you need to know.</h2></div><p>Explore a topic to find curated information and official links. Always confirm current details with the source organization.</p></div>
      <div className="category-list">{categoryMeta.map((c,i)=><Link className="category-row" key={c.code} to={`/resources?category=${encodeURIComponent(c.name)}`}><span className="cat-code">{c.code}</span><span className="cat-name">{c.name}</span><span className="cat-note">{c.note}</span><span className="cat-arrow">↗</span></Link>)}</div>
    </section>
    <section className="problem-section"><div className="shell"><div className="problem-heading"><div><Eyebrow>THE REAL-WORLD NEED</Eyebrow><h2>Important information<br/><em>should be easier to find.</em></h2></div><p>Rights, schemes, helplines and support organisations publish useful information, but it is often spread across different websites and departments.</p></div><div className="problem-grid"><article><span>01 / DISCOVERY</span><h3>Scattered information</h3><p>People may need to visit several websites and navigate different formats to find the information they need.</p></article><article><span>02 / CLARITY</span><h3>Uncertain information</h3><p>Some online pages may be outdated, unofficial or misleading. Fraudulent sites can also misuse trust or personal information.</p></article><article><span>03 / MAINTENANCE</span><h3>Changing details</h3><p>Scheme rules, eligibility conditions, contact numbers and service availability can change over time.</p></article></div><div className="solution-panel"><div><Eyebrow>OUR PROPOSED SOLUTION</Eyebrow><h2>One organised starting point.<br/><em>Clear paths to original sources.</em></h2><p>Women Awareness Portal brings important resource categories together and gives visitors a simple way to discover relevant information.</p></div><div className="solution-points"><div><strong>01</strong><span><b>Centralised directory</b>Four categories in one place: rights, schemes, helplines and support organisations.</span></div><div><strong>02</strong><span><b>Search and filters</b>Find resources by title and narrow the list by category.</span></div><div><strong>03</strong><span><b>Admin management</b>An authorised administrator can add, update and remove resource records.</span></div><div><strong>04</strong><span><b>Source links</b>Open the listed website and confirm current information with the original organisation.</span></div></div></div></div></section>
    <section className="verification-band"><div className="shell verification-inner"><div><Eyebrow>USE INFORMATION WISELY</Eyebrow><h2>Start with trusted sources.<br/><em>Verify before you act.</em></h2></div><p>This portal is an information directory, not a government or emergency-response service. Admins should check sources before adding resources, and visitors should confirm current rules, contact numbers and service availability on the official website or directly with the organisation.</p></div></section>
  </main>;
}

function ResourceCard({ resource, index }) {
  const contactFields=getResourceContactFields(resource);
  return <article className="resource-card"><div className="resource-card-top"><span className="resource-index">{String(index+1).padStart(2,'0')}</span><span className="pill">{resource.category}</span></div>
    <div className="resource-status"><VerificationBadge verified={resource.isVerified}/></div>
    <h3>{resource.title}</h3><p>{resource.description}</p>
    <div className="resource-contact-list">
      {contactFields.contactNumber&&<a href={contactNumberHref(contactFields.contactNumber)}><span aria-hidden="true">☎</span>Contact: {formatContactNumber(contactFields.contactNumber)}</a>}
      {contactFields.helplineNumber&&<a href={contactNumberHref(contactFields.helplineNumber)}><span aria-hidden="true">☎</span>Helpline: {contactFields.helplineNumber}</a>}
      {resource.email&&<a href={`mailto:${resource.email}`}><span aria-hidden="true">✉</span>{resource.email}</a>}
      {resource.websiteLink&&<a href={resource.websiteLink} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span>Official website</a>}
      {!resource.websiteLink&&<span>Official website not available</span>}
    </div>
    <Link to={`/resources/${resource._id}`} className="card-link">Open resource <span>↗</span></Link>
  </article>;
}
function Resources() {
  const location = useLocation();
  const initialCategory = new URLSearchParams(location.search).get('category') || '';
  const [items,setItems] = useState([]), [search,setSearch] = useState(''), [category,setCategory] = useState(initialCategory), [error,setError] = useState(''), [loading,setLoading] = useState(true);
  useEffect(()=>{ const p=new URLSearchParams(); if(search.trim())p.set('search',search.trim()); if(category)p.set('category',category);
    setLoading(true); apiRequest(`/resources?${p}`).then(d=>{setItems(d.resources);setError('');}).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[search,category]);
  return <main className="shell page-section"><div className="page-intro"><Eyebrow>RESOURCE LIBRARY / 01</Eyebrow><h1>Find the information<br/><em>you came for.</em></h1><p>Browse official information by topic or search by title, description or contact details.</p></div>
    <div className="filter-panel"><label className="search-field"><span>⌕</span><input aria-label="Search resources" placeholder="Search titles or contact details…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <label className="select-field"><span>FILTER BY CATEGORY</span><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <button className="reset-filter" onClick={()=>{setSearch('');setCategory('');}}>Reset ↺</button>
    </div>
    <div className="results-heading"><span>{loading?'Loading…':`${items.length} RESOURCES FOUND`}</span><span>PUBLIC DIRECTORY / INDIA</span></div>
    {error&&<p className="error-message">{error}</p>}
    <div className="resource-grid">{items.map((r,i)=><ResourceCard key={r._id} resource={r} index={i}/>)}</div>
    {!loading&&!items.length&&!error&&<div className="empty-state">No matching resources. Try a different title or category.</div>}
  </main>;
}
function ResourceDetails({admin=false}) {
  const {id}=useParams();
  const [resource,setResource]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
  const resourcesPath=admin?'/admin/resources':'/resources';
  useEffect(()=>{
    let active=true;
    setLoading(true);setError('');setResource(null);
    apiRequest(`/resources/${id}`).then(d=>{if(active)setResource(d.resource);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[id]);
  if(loading)return <main className="shell page-section">Loading resource…</main>;
  if(error)return <main className="shell page-section"><Link to={resourcesPath} className="back-link">{admin?'← BACK TO RESOURCES':'← BACK TO RESOURCE LIBRARY'}</Link><p className="error-message" role="alert">{error}</p></main>;
  if(!resource)return <main className="shell page-section"><Link to={resourcesPath} className="back-link">{admin?'← BACK TO RESOURCES':'← BACK TO RESOURCE LIBRARY'}</Link><p className="error-message" role="alert">Resource not found.</p></main>;
  const contactFields=getResourceContactFields(resource);
  const formatDate=value=>value?new Date(value).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}):'Not available';
  return <main className="shell page-section detail-page"><Link to={resourcesPath} className="back-link">{admin?'← BACK TO RESOURCES':'← BACK TO RESOURCE LIBRARY'}</Link><div className="detail-layout">
    <aside className="detail-aside"><Eyebrow>RESOURCE RECORD</Eyebrow><span className="detail-category">{resource.category}</span><div className="resource-status"><VerificationBadge verified={resource.isVerified}/></div><p>Use the official source below to confirm the latest information.</p></aside>
    <article className="detail-content"><h1>{resource.title}</h1><p className="detail-description">{resource.description}</p><div className="detail-fields">
      {(contactFields.contactNumber||admin)&&<div><span>CONTACT NUMBER</span>{contactFields.contactNumber?<a href={contactNumberHref(contactFields.contactNumber)}><span aria-hidden="true">☎ </span>{formatContactNumber(contactFields.contactNumber)}</a>:<strong>Not provided</strong>}</div>}
      {(contactFields.helplineNumber||admin)&&<div><span>HELPLINE NUMBER</span>{contactFields.helplineNumber?<a href={contactNumberHref(contactFields.helplineNumber)}><span aria-hidden="true">☎ </span>{contactFields.helplineNumber}</a>:<strong>Not provided</strong>}</div>}
      {(resource.email||admin)&&<div><span>EMAIL ADDRESS</span>{resource.email?<a href={`mailto:${resource.email}`}><span aria-hidden="true">✉ </span>{resource.email}</a>:<strong>Not provided</strong>}</div>}
      <div><span>WEBSITE LINK</span>{resource.websiteLink?<a href={resource.websiteLink} target="_blank" rel="noopener noreferrer">{resource.websiteLink} ↗</a>:<strong>Official website not available</strong>}</div>
      <div><span>DATE ADDED</span><strong>{formatDate(resource.dateAdded)}</strong></div>
      {resource.updatedAt&&<div><span>LAST UPDATED</span><strong>{formatDate(resource.updatedAt)}</strong></div>}
    </div>{admin&&<div className="detail-actions"><Link className="btn btn-dark" to={`/admin/resources/${resource._id}/edit`}>Edit resource ↗</Link></div>}</article></div></main>;
}
function Eye() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>;
}
function EyeOff() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="m3 3 18 18"/>
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a13.6 13.6 0 0 1-3.1 3.6"/>
    <path d="M6.2 6.2C3.5 7.7 2 12 2 12s3.5 7 10 7c1 0 1.9-.1 2.7-.4"/>
  </svg>;
}
function Login({onLogin}) {
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const d=await apiRequest('/auth/login',{method:'POST',body:JSON.stringify({email,password})});onLogin(d);}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <main className="auth-shell"><div className="auth-aside"><Eyebrow>RESTRICTED AREA</Eyebrow><h1>Keep the<br/><em>directory</em><br/>up to date.</h1><p>Authorized administrators can review and maintain the information shared on this portal.</p><span className="auth-aside-foot">WOMEN AWARENESS PORTAL / ADMIN</span></div>
    <form className="auth-form" onSubmit={submit}><span className="form-kicker">ADMINISTRATOR ACCESS</span><h2>Welcome back.</h2><p>Sign in with your administrator credentials.</p>
      <label>Email address<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label>Password<div className="password-field"><input id="admin-password" type={showPassword?'text':'password'} required minLength="8" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="password-toggle" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} aria-controls="admin-password" onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff/>:<Eye/>}</button></div></label>
      {error&&<p className="error-message">{error}</p>}<button className="btn btn-dark auth-submit" disabled={busy}>{busy?'Signing in…':'Sign in to workspace ↗'}</button>
      <Link className="back-link" to="/">← RETURN TO PORTAL</Link>
    </form></main>;
}
function ResourceForm({initial,onSave,onCancel}) {
  const initialContactFields=getResourceContactFields(initial||{});
  const [form,setForm]=useState(initial?{
    title:initial.title||'',category:initial.category||categories[0],description:initial.description||'',
    contactNumber:initialContactFields.contactNumber,helplineNumber:initialContactFields.helplineNumber,email:initial.email||'',websiteLink:initial.websiteLink||''
  }: {title:'',category:categories[0],description:'',contactNumber:'',helplineNumber:'',email:'',websiteLink:''});
  const [error,setError]=useState(''),[fieldErrors,setFieldErrors]=useState({}),[saving,setSaving]=useState(false);
  const saveInFlight=useRef(false);
  function change(e){
    const {name,value}=e.target;
    setForm(current=>({...current,[name]:value}));
    setFieldErrors(current=>({...current,[name]:getResourceFieldError(name,value,categories)}));
    setError('');
  }
  async function submit(e){e.preventDefault();if(saveInFlight.current)return;setError('');
    const data={title:form.title.trim(),category:form.category,description:form.description.trim(),contactNumber:form.contactNumber.trim(),helplineNumber:form.helplineNumber.trim(),email:form.email.trim().toLowerCase(),websiteLink:form.websiteLink.trim()};
    const errors=Object.fromEntries(Object.keys(data).map(field=>[field,getResourceFieldError(field,data[field],categories)]).filter(([,message])=>message));
    setFieldErrors(errors);
    if(Object.keys(errors).length){setError('Please correct the highlighted fields before saving.');return;}
    saveInFlight.current=true;setSaving(true);
    try{await onSave(data);}catch(err){setError(err.message);}finally{saveInFlight.current=false;setSaving(false);}
  }
  return <form className="editor-form" noValidate onSubmit={submit}>
    <div className="form-grid"><label>Title <span>Required. Plain text, 3–150 characters.</span><input name="title" required minLength="3" maxLength="150" value={form.title} onChange={change} aria-invalid={Boolean(fieldErrors.title)} placeholder="Enter resource title"/>{fieldErrors.title&&<small className="field-error" role="alert">{fieldErrors.title}</small>}</label>
      <label>Category <span>Required. Select one available category.</span><select name="category" required value={form.category} onChange={change} aria-invalid={Boolean(fieldErrors.category)}>{categories.map(c=><option key={c}>{c}</option>)}</select>{fieldErrors.category&&<small className="field-error" role="alert">{fieldErrors.category}</small>}</label>
      <label className="wide-field">Description <span>Required. Plain text, 20–5000 characters.</span><textarea name="description" required minLength="20" maxLength="5000" rows="6" value={form.description} onChange={change} aria-invalid={Boolean(fieldErrors.description)} placeholder="Provide a clear, source-backed description…"/><small>{form.description.length} / 5000 characters</small>{fieldErrors.description&&<small className="field-error" role="alert">{fieldErrors.description}</small>}</label>
      <label>Contact Number <span>Optional: Enter a 10-digit Indian mobile number, with or without the +91 country code. Leave blank if unavailable.</span><input name="contactNumber" type="tel" maxLength="14" value={form.contactNumber} onChange={change} aria-invalid={Boolean(fieldErrors.contactNumber)} placeholder="9876543210 or +91 9876543210"/>{fieldErrors.contactNumber&&<small className="field-error" role="alert">{fieldErrors.contactNumber}</small>}</label>
      <label>Helpline Number <span>Optional: Enter an official helpline number containing 2–8 digits. Leave blank if unavailable.</span><input name="helplineNumber" type="text" inputMode="numeric" maxLength="8" value={form.helplineNumber} onChange={change} aria-invalid={Boolean(fieldErrors.helplineNumber)} placeholder="181"/>{fieldErrors.helplineNumber&&<small className="field-error" role="alert">{fieldErrors.helplineNumber}</small>}</label>
      <label>Email Address <span>Optional. Saved in lowercase.</span><input name="email" type="email" maxLength="254" value={form.email} onChange={change} aria-invalid={Boolean(fieldErrors.email)} placeholder="support@example.org"/>{fieldErrors.email&&<small className="field-error" role="alert">{fieldErrors.email}</small>}</label>
      <label>Website Link <span>Optional when no official website is available. HTTP(S) only, max 2048 characters.</span><input name="websiteLink" type="url" maxLength="2048" value={form.websiteLink} onChange={change} aria-invalid={Boolean(fieldErrors.websiteLink)} placeholder="https://official-website.gov.in"/>{fieldErrors.websiteLink&&<small className="field-error" role="alert">{fieldErrors.websiteLink}</small>}</label>
    </div>
    <div className="date-note"><span>DATE ADDED</span><strong>Set automatically when saved</strong><small>This field is generated by the server and cannot be edited.</small></div>
    {error&&<p className="error-message" role="alert">{error}</p>}<div className="editor-actions"><button className="btn btn-dark" disabled={saving}>{saving?'Saving…':'Save resource ↗'}</button><button type="button" className="btn btn-light" onClick={onCancel} disabled={saving}>Cancel</button></div>
  </form>;
}
function Dashboard() {
  const [items,setItems]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
  useEffect(()=>{apiRequest('/resources').then(d=>setItems(d.resources)).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
  const needsReview=items.filter(item=>!item.isVerified).length;
  return <main className="shell page-section"><div className="dashboard-top"><div><Eyebrow>ADMIN WORKSPACE / OVERVIEW</Eyebrow><h1>Resource<br/><em>management.</em></h1><p>Review and maintain the information available in the public directory.</p></div><Link className="btn btn-dark" to="/admin/resources">Open all resources ↗</Link></div>
    <div className="dashboard-metrics"><div><span>TOTAL RESOURCES</span><strong>{loading?'…':items.length.toString().padStart(2,'0')}</strong></div><div><span>NEEDS REVIEW</span><strong>{loading?'…':needsReview.toString().padStart(2,'0')}</strong></div><div><span>RESOURCE CATEGORIES</span><strong>04</strong></div></div>
    {error&&<p className="error-message">{error}</p>}
    {!loading&&<div className="category-counts" aria-label="Resource counts by category">{categories.map(category=><div key={category}><span>{category}</span><strong>{items.filter(item=>item.category===category).length}</strong></div>)}</div>}
    <div className="table-heading"><h2>Resource workspace</h2><span>MANAGE / VERIFY RECORDS</span></div>
    <div className="solution-panel admin-dashboard-panel"><div><Eyebrow>ADMIN TOOLS</Eyebrow><h2>Keep the directory<br/><em>accurate and current.</em></h2><p>Review newly added entries, check their source information and set their verification status.</p></div>
      <div className="solution-points"><div><strong>01</strong><span><b>Manage resources</b>Add, edit or remove a directory entry.</span></div><div><strong>02</strong><span><b>Verify information</b>Mark reviewed resources as verified or return them for review.</span></div><Link className="btn btn-dark" to="/admin/resources">Go to all resources ↗</Link></div>
    </div>
  </main>;
}
function ResourceManagement() {
  const location=useLocation();
  const [items,setItems]=useState([]),[error,setError]=useState(''),[notice,setNotice]=useState(()=>location.state?.notice||''),[loading,setLoading]=useState(true);
  const [searchText,setSearchText]=useState(''),[categoryFilter,setCategoryFilter]=useState('');
  const [pendingVerification,setPendingVerification]=useState(null),[confirmationChecked,setConfirmationChecked]=useState(false);
  const [verificationBusy,setVerificationBusy]=useState(false),[verificationError,setVerificationError]=useState('');
  const verificationInFlight=useRef(false);
  async function load(){setLoading(true);try{const d=await apiRequest('/resources');setItems(d.resources);setError('');}catch(e){setError(e.message);}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  async function remove(id){if(!window.confirm('Delete this resource permanently?'))return;try{await apiRequest(`/resources/${id}`,{method:'DELETE'});setNotice('Resource deleted.');await load();}catch(e){setError(e.message);}}
  function reviewVerification(resource){
    setPendingVerification(resource);setConfirmationChecked(false);setVerificationError('');setError('');setNotice('');
  }
  function cancelVerification(){
    if(verificationBusy)return;
    setPendingVerification(null);setConfirmationChecked(false);setVerificationError('');
  }
  async function confirmVerification(){
    if(!pendingVerification||!confirmationChecked||verificationInFlight.current)return;
    verificationInFlight.current=true;setVerificationBusy(true);setVerificationError('');
    try {
      const d=await apiRequest(`/resources/${pendingVerification._id}/verification`,{method:'PATCH',body:JSON.stringify({isVerified:!pendingVerification.isVerified})});
      setItems(current=>current.map(item=>item._id===pendingVerification._id?d.resource:item));
      setNotice(d.message);
      setPendingVerification(null);setConfirmationChecked(false);
    } catch(e){setVerificationError(e.message);}
    finally{verificationInFlight.current=false;setVerificationBusy(false);}
  }
  const searchNeedle=searchText.trim().toLowerCase();
  const visibleItems=items.filter(item=>(!categoryFilter||item.category===categoryFilter)
    &&(!searchNeedle||[item.title,item.description,item.contactNumber,item.helplineNumber,item.email,item.websiteLink].some(value=>String(value||'').toLowerCase().includes(searchNeedle))));
  const pendingContactFields=pendingVerification?getResourceContactFields(pendingVerification):null;
  return <main className="shell page-section"><Link className="back-link" to="/admin">← BACK TO DASHBOARD</Link>
    <div className="dashboard-top"><div><Eyebrow>RESOURCE MANAGEMENT / DIRECTORY</Eyebrow><h1>All<br/><em>resources.</em></h1><p>Review, verify and maintain public directory entries.</p></div><Link className="btn btn-dark" to="/admin/resources/new">＋ Add new resource</Link></div>
    {error&&<p className="error-message" role="alert">{error}</p>}{notice&&<p className="success-message" role="status">{notice}</p>}
    <div className="table-heading"><h2>All resources</h2><span>EDIT / DELETE RECORDS</span></div>
    <div className="filter-panel admin-resource-filters">
      <label className="search-field"><span>⌕</span><input aria-label="Search admin resources" placeholder="Search title or contact details…" value={searchText} onChange={event=>setSearchText(event.target.value)}/></label>
      <label className="select-field"><span>FILTER BY CATEGORY</span><select aria-label="Filter admin resources by category" value={categoryFilter} onChange={event=>setCategoryFilter(event.target.value)}><option value="">All categories</option>{categories.map(category=><option key={category} value={category}>{category}</option>)}</select></label>
      <button className="reset-filter" type="button" onClick={()=>{setSearchText('');setCategoryFilter('');}}>Reset ↺</button>
    </div>
    <div className="table-scroll"><table><thead><tr><th>Title</th><th>Category</th><th>Contact Information</th><th>Verification Status</th><th>Date Added</th><th>Actions</th></tr></thead><tbody>
      {visibleItems.map(r=>{const contactFields=getResourceContactFields(r);return <tr key={r._id}><td className="table-title"><Link className="table-title-link" to={`/admin/resources/${r._id}`}>{r.title}</Link></td><td><span className="table-category">{r.category}</span></td><td className="admin-contact-info">
        {contactFields.contactNumber&&<a href={contactNumberHref(contactFields.contactNumber)}>Contact: {formatContactNumber(contactFields.contactNumber)}</a>}
        {contactFields.helplineNumber&&<a href={contactNumberHref(contactFields.helplineNumber)}>Helpline: {contactFields.helplineNumber}</a>}
        {r.email&&<a href={`mailto:${r.email}`}>{r.email}</a>}
        {r.websiteLink&&<a href={r.websiteLink} target="_blank" rel="noopener noreferrer">{r.websiteLink} ↗</a>}
        {!r.websiteLink&&<span>Official website not available</span>}
      </td><td><VerificationBadge verified={r.isVerified}/></td><td>{r.dateAdded?new Date(r.dateAdded).toLocaleDateString('en-IN'):'—'}</td><td className="table-actions"><Link to={`/admin/resources/${r._id}/edit`}>Edit</Link><button onClick={()=>reviewVerification(r)}>{r.isVerified?'Mark as Needs Review':'Mark as Verified'}</button><button className="delete-action" onClick={()=>remove(r._id)}>Delete</button></td></tr>;})}
    </tbody></table>{loading?<div className="empty-state">Loading resources…</div>:!visibleItems.length&&!error&&<div className="empty-state">{items.length?'No resources match your search and category.':'No resources have been added yet.'}</div>}</div>
    {pendingVerification&&<div className="verification-modal-backdrop"><section className="verification-modal" role="dialog" aria-modal="true" aria-labelledby="verification-dialog-title">
      <Eyebrow>RESOURCE VERIFICATION / REVIEW</Eyebrow>
      <h2 id="verification-dialog-title">{pendingVerification.isVerified?'Return resource to review?':'Review before verifying'}</h2>
      <p className="verification-explanation">{pendingVerification.isVerified?'This resource will no longer be marked as verified and will appear as Needs Review to visitors.':'Confirm only after you have reviewed the resource information and checked its available official source.'}</p>
      <div className="review-resource">
        <div><span>TITLE</span><strong>{pendingVerification.title}</strong></div>
        <div><span>CATEGORY</span><strong>{pendingVerification.category}</strong></div>
        <div className="review-description"><span>DESCRIPTION</span><p>{pendingVerification.description}</p></div>
        <div><span>CONTACT NUMBER</span>{pendingContactFields.contactNumber?<a href={contactNumberHref(pendingContactFields.contactNumber)}>{formatContactNumber(pendingContactFields.contactNumber)}</a>:<strong>Not provided</strong>}</div>
        <div><span>HELPLINE NUMBER</span>{pendingContactFields.helplineNumber?<a href={contactNumberHref(pendingContactFields.helplineNumber)}>{pendingContactFields.helplineNumber}</a>:<strong>Not provided</strong>}</div>
        <div><span>EMAIL ADDRESS</span>{pendingVerification.email?<a href={`mailto:${pendingVerification.email}`}>{pendingVerification.email}</a>:<strong>Not provided</strong>}</div>
        <div><span>WEBSITE LINK</span>{pendingVerification.websiteLink?<a href={pendingVerification.websiteLink} target="_blank" rel="noopener noreferrer">{pendingVerification.websiteLink} ↗</a>:<strong>Official website not available</strong>}</div>
      </div>
      <label className="verification-consent"><input type="checkbox" checked={confirmationChecked} disabled={verificationBusy} onChange={event=>setConfirmationChecked(event.target.checked)}/><span>{pendingVerification.isVerified?'I confirm this resource should return to Needs Review.':'I have reviewed the resource information and checked the available official source.'}</span></label>
      {verificationError&&<p className="error-message" role="alert">{verificationError}</p>}
      <div className="editor-actions"><button type="button" className="btn btn-dark" disabled={!confirmationChecked||verificationBusy} onClick={confirmVerification}>{verificationBusy?'Saving…':pendingVerification.isVerified?'Confirm Change':'Confirm Verification'}</button><button type="button" className="btn btn-light" disabled={verificationBusy} onClick={cancelVerification}>Cancel</button></div>
    </section></div>}
  </main>;
}
function ResourceEditor() {
  const {id}=useParams(),navigate=useNavigate();
  const [initial,setInitial]=useState(null),[loading,setLoading]=useState(Boolean(id)),[error,setError]=useState('');
  useEffect(()=>{
    if(!id)return;
    let active=true;
    apiRequest(`/resources/${id}`).then(d=>{if(active)setInitial(d.resource);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[id]);
  async function save(form){
    const result=id
      ?await apiRequest(`/resources/${id}`,{method:'PUT',body:JSON.stringify(form)})
      :await apiRequest('/resources',{method:'POST',body:JSON.stringify(form)});
    navigate('/admin/resources',{replace:true,state:{notice:result.message}});
  }
  if(loading)return <main className="shell page-section">Loading resource…</main>;
  if(error)return <main className="shell page-section"><Link className="back-link" to="/admin/resources">← BACK TO RESOURCES</Link><p className="error-message" role="alert">{error}</p></main>;
  return <main className="shell page-section"><Link className="back-link" to="/admin/resources">← BACK TO RESOURCES</Link><div className="page-intro compact"><Eyebrow>RESOURCE MANAGEMENT / EDITOR</Eyebrow><h1>{id?'Update resource':'Add a resource'}<em>.</em></h1><p>Use the field formats shown below. Verify all public information before saving.</p></div><ResourceForm key={id||'new'} initial={initial} onSave={save} onCancel={()=>navigate('/admin/resources')}/></main>;
}
function Protected({admin,children}){const navigate=useNavigate();useEffect(()=>{if(!admin)navigate('/admin/login',{replace:true});},[admin,navigate]);return admin?children:null;}
export default function App(){
  const [admin,setAdmin]=useState(()=>localStorage.getItem('wap_admin')==='true'&&!!localStorage.getItem('wap_token'));
  const navigate=useNavigate();
  useEffect(()=>{const expire=()=>{setAdmin(false);navigate('/admin/login',{replace:true});};window.addEventListener('wap-session-expired',expire);return()=>window.removeEventListener('wap-session-expired',expire);},[navigate]);
  function login(data){localStorage.setItem('wap_token',data.token);localStorage.setItem('wap_admin','true');setAdmin(true);navigate('/admin');}
  function logout(){localStorage.removeItem('wap_token');localStorage.removeItem('wap_admin');setAdmin(false);navigate('/');}
  return <><Header admin={admin} logout={logout}/><Routes><Route path="/" element={<Home/>}/><Route path="/resources" element={<Resources/>}/><Route path="/resources/:id" element={<ResourceDetails/>}/>
    <Route path="/admin/login" element={admin?<Dashboard/>:<Login onLogin={login}/>}/><Route path="/admin" element={<Protected admin={admin}><Dashboard/></Protected>}/>
    <Route path="/admin/resources" element={<Protected admin={admin}><ResourceManagement/></Protected>}/>
    <Route path="/admin/resources/new" element={<Protected admin={admin}><ResourceEditor/></Protected>}/>
    <Route path="/admin/resources/:id" element={<Protected admin={admin}><ResourceDetails admin/></Protected>}/>
    <Route path="/admin/resources/:id/edit" element={<Protected admin={admin}><ResourceEditor/></Protected>}/>
    <Route path="*" element={<main className="shell page-section"><Eyebrow>404 / NOT FOUND</Eyebrow><h1>This page isn't<br/><em>in the directory.</em></h1><Link className="btn btn-dark" to="/">Return to overview</Link></main>}/>
  </Routes><footer className="footer"><div className="shell footer-inner"><span className="footer-brand">WOMEN AWARENESS PORTAL</span><span>Public information directory · India</span><Link to="/resources">Explore resources ↗</Link></div></footer></>;
}
