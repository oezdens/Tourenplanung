import { useNavigate, useLocation } from 'react-router-dom'
import { Recycle, LogOut } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useState, useEffect } from 'react'

export default function TopNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const [userEmail, setUserEmail] = useState<string>('')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        setUserEmail(user.email)
      }
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const navItems = [
    { label: 'Dashboard', path: '/' },
    { label: 'Kunden', path: '/customers' },
    { label: 'Touren', path: '/routes' },
    { label: 'Kalender', path: '/calendar' },
    { label: 'Import', path: '/import' },
  ]

  const isActive = (path: string) => {
    return location.pathname === path
  }

  return (
    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
              <Recycle size={24} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-semibold tracking-wide">WasteRoute</h1>
          </div>
          <div className="flex items-center gap-8 text-sm">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`hover:text-white transition-colors relative py-1 ${
                  isActive(item.path) ? 'font-semibold' : 'text-white/90'
                }`}
              >
                {item.label}
                {isActive(item.path) && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white rounded-full" />
                )}
              </button>
            ))}
            <div className="flex items-center gap-4 ml-4 pl-4 border-l border-white/30">
              <span className="text-white/90 text-xs">{userEmail}</span>
              <button
                onClick={handleLogout}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors backdrop-blur-sm"
                title="Abmelden"
              >
                <LogOut size={18} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
