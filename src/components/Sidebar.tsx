import { Link, useLocation } from 'react-router-dom'
import { Trash2 } from 'lucide-react'

export default function Sidebar() {
  const location = useLocation()

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <aside className="w-72 bg-gradient-to-b from-primary to-primary-dark flex-shrink-0 shadow-xl">
      <div className="flex h-full flex-col p-6">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="bg-white rounded-2xl size-14 flex items-center justify-center shadow-lg">
            <Trash2 className="text-primary" size={28} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-white text-xl font-black leading-tight tracking-tight">
              WasteRoute
            </h1>
            <p className="text-emerald-100 text-sm font-medium">
              Mülltonnenverwaltung
            </p>
          </div>
        </div>

        {/* Only show Dashboard link */}
        {!isActive('/') && (
          <nav className="flex flex-col gap-2">
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-white hover:bg-white/10"
            >
              <span className="text-sm font-semibold">← Zurück zum Dashboard</span>
            </Link>
          </nav>
        )}
      </div>
    </aside>
  )
}
