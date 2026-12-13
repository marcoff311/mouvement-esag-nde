import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import { Component, lazy, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createHashRouter, RouterProvider, ScrollRestoration, Outlet } from 'react-router-dom'
import { Profile } from './components/Profile'
import Home from './Home'
import Layout from './Layout'
import './index.css'
import { ContentProvider } from './lib/content'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Gallery } from './sections/Gallery'
import { Join } from './sections/Join'
import { Program } from './sections/Program'
import { Team } from './sections/Team'

const Admin = lazy(() => import('./admin/Admin'))

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <div className="wrap py-24"><p className="text-xl">La page n'a pas pu s'afficher.</p><button className="btn btn-bleu mt-6" onClick={() => location.reload()}>Recharger</button></div>
      : this.props.children
  }
}

const routes = [{
  element: <><Outlet /><ScrollRestoration /></>,
  children: [
    {
      element: <Layout />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/a-propos', element: <About /> },
        { path: '/equipe', element: <><Team /><Outlet /></>, children: [{ path: ':slug', element: <Profile /> }] },
        { path: '/engagements', element: <Program /> },
        { path: '/galerie', element: <Gallery /> },
        { path: '/rejoindre', element: <Join /> },
        { path: '/contact', element: <Contact /> },
      ],
    },
    { path: '/admin', element: <Suspense fallback={<p className="p-10">Chargement…</p>}><Admin /></Suspense> },
    { path: '*', element: <div className="wrap py-24"><h1 className="h2">Page introuvable</h1><a className="btn btn-bleu mt-8" href="/">Retour à l'accueil</a></div> },
  ],
}]
const router = import.meta.env.VITE_PREVIEW ? createHashRouter(routes) : createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode><ErrorBoundary><ContentProvider><RouterProvider router={router} /></ContentProvider></ErrorBoundary></StrictMode>,
)
