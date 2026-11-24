// Local V2 entry: no V1 router, auth provider, tracking, or checkout is mounted.
import React, { Suspense, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AskDialogHost, AppToaster } from '@/components/ui/ask-dialog';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@/index.css';
import '@/styles/customer-typography.css';

// USEWOK_LOCAL_SITE_CONFIG_V2
import {useLocalSiteConfig} from './useLocalSiteConfig';
const ReactPreview = React.lazy(() => import('./ReactPreview'));
// Only known, imported destinations. Never fall through to a legacy public page.
const pages = [
  ['/', 'landing.html', 'Home'],
  ['/pricing', 'pricing.html', 'Pricing'],
  ['/blog', 'blog.html', 'Blog'],
  ['/blog-post', 'blog-post.html', 'Blog article'],
  ['/contact', 'contact.html', 'Contact'],
  ['/mission', 'mission.html', 'Mission'],
  ['/affiliate', 'affiliate.html', 'Affiliate program'],
  ['/privacy', 'privacy-policy.html', 'Privacy policy'],
  ['/terms', 'terms-of-service.html', 'Terms of service'],
  ['/signup', 'signup.html', 'Sign up'],
  ['/onboarding', 'onboarding.html', 'Onboarding'],
  ['/onboarding-plan', 'onboarding-plan.html', 'Choose your plan'],
  ['/onboarding-ready', 'onboarding-ready.html', 'Ready'],
  ['/workspace', 'usewok-workspace.html', 'Workspace'],
  ['/invite', 'invite.html', 'Invitation'],
];
function Frame({file, label, query = "", edition = null}) {
  const config = useLocalSiteConfig();
  const initialQuery = useRef(query);
  const editionRef = useRef(edition);
  editionRef.current = edition;
  const ref = useRef(null);
  const navigate = useNavigate();
  const sendEdition = () => { if (editionRef.current) ref.current?.contentWindow?.postMessage({kind:"uw-blog-edition", edition:editionRef.current}, window.location.origin); };
  useEffect(() => { sendEdition(); }, [edition]);
  useEffect(() => {
    function receive(event) {
      if (event.origin !== window.location.origin || event.source !== ref.current?.contentWindow) return;
      if (event.data?.kind === 'uw-blog-ready') sendEdition();
      if (event.data?.kind === 'uw-preview-login') navigate('/__dev/v2/login');
      if (event.data?.kind === 'uw-preview-editorial' && /^\/blog(?:\/client)?(?:\/[a-z0-9][a-z0-9-]{0,220})?$/.test(event.data.path || '')) navigate(event.data.path);
      const page = pages.find(([,f]) => f === event.data?.file);
      if (event.data?.kind === 'uw-preview-route' && page) navigate(page[0]);
      if (event.data?.kind === 'uw-preview-page' && page) document.title = page[2] + ' — UseWok';
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [navigate]);
  if (config.error) return <div role="alert" style={{padding:24}}>Configuration locale indisponible : {config.error} <button onClick={config.retry} style={{textDecoration:'underline'}}>Réessayer</button></div>;
  if (!config.token) return <div role="status" style={{padding:24}}>Loading UseWok V2…</div>;
  const params = new URLSearchParams(file === 'usewok-workspace.html' ? '?view=home' : edition ? initialQuery.current : query);
  params.set('uwcfg',config.token);
  return <iframe key={file} ref={ref} onLoad={sendEdition} src={'/' + file + '?' + params.toString()} title={'UseWok V2 preview — ' + label} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer" style={{width:'100%',height:'100dvh',border:0,display:'block'}} />;
}
// USEWOK_EDITORIAL_V2
function EditorialFrame({client=false}) {
  const {slug}=useParams();
  if (!/^[a-z0-9][a-z0-9-]{0,220}$/.test(slug || '')) return <Unavailable/>;
  return <Frame key={slug} file='blog-post.html' label='Article' query={'?article='+encodeURIComponent(slug)}/>;
}
// USEWOK_BLOG_FAST_V2
function BlogRoute() {
  const {slug}=useParams();
  if (slug && slug !== 'advertise') return <EditorialFrame/>;
  const edition=slug==='advertise'?'advertise':'official';
  return <Frame key="blog-list" file="blog.html" label="Blog" edition={edition} query={edition==='advertise'?'?edition=advertise':''}/>;
}
function Branding() {
  const {pathname} = useLocation();
  useEffect(() => {
    const page = pages.find(([p]) => p === pathname || (p === '/' ? pathname === '/__dev/landing-v2' : pathname === '/__dev/v2' + p));
    const authTitles = {'/__dev/v2/login':'Sign in','/__dev/v2/forgot-password':'Forgot password','/__dev/v2/reset-sent':'Check your inbox'};
    document.title = (pathname.startsWith('/__dev/admin-v2') ? 'Administration' : page?.[2] || authTitles[pathname] || 'V2 Preview') + ' — UseWok';
  }, [pathname]);
  return null;
}
function Hub() {
  return <main style={{maxWidth:920,margin:'0 auto',padding:32}}><h1 style={{fontSize:26,fontWeight:600}}>UseWok V2 — Local preview</h1><p style={{margin:'12px 0 24px'}}>Base44 catalog only. Demo data; no sign-in, customer operations or payments.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12}}>{[...pages.map(([p,,t])=>[p,t]),['/login','Login'],['/forgot-password','Forgot password'],['/__dev/v2/reset-sent','Reset confirmation'],['/__dev/admin-v2/promotions','Admin — Promotions'],['/__dev/admin-v2/announcements','Admin — Announcements'],['/__dev/admin-v2/pricing','Admin — Pricing']].map(([path,label])=><Link key={path} to={path} style={{border:'1px solid #8885',borderRadius:10,padding:14}}>{label}</Link>)}</div></main>;
}
function Unavailable(){return <main style={{maxWidth:640,margin:'0 auto',padding:32}}><h1 style={{fontSize:24,fontWeight:600}}>Not available in V2 yet</h1><p style={{margin:'16px 0'}}>This legacy page or service is not part of the local V2 preview.</p><Link to="/__dev/v2" style={{textDecoration:'underline'}}>Back to V2 preview</Link></main>}
const redirects = [
 ['/login','/__dev/v2/login'], ['/forgot-password','/__dev/v2/forgot-password'], ['/register','/signup'],
 ['/privacy-policy','/privacy'], ['/terms-of-service','/terms'], ['/affiliates','/affiliate'],
 ['/dashboard','/workspace'], ['/app','/workspace'], ['/admin','/__dev/admin-v2/promotions'],
 ['/admin-v2','/__dev/admin-v2/promotions'], ['/admin-v2/promotions','/__dev/admin-v2/promotions'],
 ['/admin-v2/announcements','/__dev/admin-v2/announcements'], ['/admin-v2/pricing','/__dev/admin-v2/pricing'],
];
function App(){return <BrowserRouter><Branding/><Suspense fallback={<div role="status">Loading UseWok V2…</div>}><Routes>
 {pages.filter(([path])=>path!=='/blog').map(([path,file,label])=><Route key={path} path={path} element={<Frame key={file} file={file} label={label}/>}/>)}
 {pages.map(([path,file,label])=><Route key={'dev'+path} path={path==='/'?'/__dev/landing-v2':'/__dev/v2'+path} element={<Frame key={file} file={file} label={label}/>}/>)}
 {redirects.map(([path,to])=><Route key={path} path={path} element={<Navigate replace to={to}/>}/>)}
 <Route path="/__dev/v2" element={<Hub/>}/>
 {/* // USEWOK_BLOG_FINITION_V2 */}
 <Route path="/blog/:slug?" element={<BlogRoute/>}/>
 <Route path="/blog/client/:slug" element={<Navigate replace to="/blog"/>}/>
 {['login','forgot-password','reset-sent'].map(name=><Route key={name} path={'/__dev/v2/'+name} element={<ReactPreview/>}/>)}
 <Route path="/__dev/admin-v2/*" element={<ReactPreview/>}/>
 <Route path="*" element={<Unavailable/>}/>
 </Routes></Suspense><Toaster/><AppToaster/><AskDialogHost/></BrowserRouter>}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
