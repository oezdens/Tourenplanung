import { useNavigate } from 'react-router-dom'
import { Users, Route, Upload, Calendar, Recycle, CheckCircle, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const navigate = useNavigate()
  const [userEmail, setUserEmail] = useState<string>('')
  const [stats, setStats] = useState({
    customers: 0,
    routes: 0,
    completedRoutes: 0,
    scheduledDates: 0,
  })

  useEffect(() => {
    loadStats()
    getUser()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user?.email) {
      setUserEmail(user.email)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const loadStats = async () => {
    const [customersRes, routesRes, schedulesRes] = await Promise.all([
      supabase.from('customers').select('*', { count: 'exact', head: true }),
      supabase.from('routes').select('*'),
      supabase.from('schedules').select('*', { count: 'exact', head: true }),
    ])

    const totalRoutes = routesRes.data?.length || 0
    const completedRoutes = routesRes.data?.filter((r: any) => r.status === 'Abgeschlossen').length || 0
    const completedPercentage = totalRoutes > 0 ? Math.round((completedRoutes / totalRoutes) * 100) : 0

    setStats({
      customers: customersRes.count || 0,
      routes: totalRoutes,
      completedRoutes: completedPercentage,
      scheduledDates: schedulesRes.count || 0,
    })
  }

  const statCards = [
    {
      title: 'GESAMT KUNDEN',
      value: stats.customers,
      subtitle: 'Alle Kunden',
      percentage: '100%',
      icon: Users,
      iconBg: 'bg-gray-100 dark:bg-gray-800',
      iconColor: 'text-gray-600 dark:text-gray-400',
      progressColor: 'bg-gray-300 dark:bg-gray-700',
    },
    {
      title: 'GEPLANTE TOUREN',
      value: stats.routes,
      subtitle: `Von ${stats.routes} Touren`,
      percentage: '100%',
      icon: Route,
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-500',
      progressColor: 'bg-blue-400',
    },
    {
      title: 'ABGESCHLOSSEN',
      value: Math.round((stats.completedRoutes * stats.routes) / 100),
      subtitle: 'Erfolgsquote',
      percentage: `${stats.completedRoutes}%`,
      icon: CheckCircle,
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-500',
      progressColor: 'bg-green-400',
    },
    {
      title: 'TERMINE',
      value: stats.scheduledDates,
      subtitle: `Von ${stats.scheduledDates} Terminen`,
      percentage: '100%',
      icon: Calendar,
      iconBg: 'bg-cyan-100 dark:bg-cyan-900/30',
      iconColor: 'text-cyan-500',
      progressColor: 'bg-cyan-400',
    },
  ]

  const modules = [
    {
      title: 'Kunden',
      description: 'Hier können Sie Ihre Kunden verwalten, Kontaktdaten pflegen und Mülltonnen zuordnen',
      icon: Users,
      path: '/customers',
      iconBg: 'bg-gray-100 dark:bg-gray-800',
      iconColor: 'text-gray-600 dark:text-gray-400',
    },
    {
      title: 'Touren',
      description: 'Erstellen und optimieren Sie Ihre Routen mit Entfernungsberechnung und PDF-Export',
      icon: Route,
      path: '/routes',
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-500',
    },
    {
      title: 'Kalender',
      description: 'Übersicht aller Abfuhrtermine mit Kundenauswahl und automatischer Routenoptimierung',
      icon: Calendar,
      path: '/calendar',
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-500',
    },
    {
      title: 'Import',
      description: 'Importieren Sie Abfuhrtermine per CSV-Datei mit Stadt- und Gemeindeauswahl',
      icon: Upload,
      path: '/import',
      iconBg: 'bg-cyan-100 dark:bg-cyan-900/30',
      iconColor: 'text-cyan-500',
    },
  ]

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Top Bar */}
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
              <button onClick={() => navigate('/')} className="hover:text-white transition-colors font-semibold relative py-1">
                Dashboard
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white rounded-full" />
              </button>
              <button onClick={() => navigate('/customers')} className="hover:text-white transition-colors text-white/90">Kunden</button>
              <button onClick={() => navigate('/routes')} className="hover:text-white transition-colors text-white/90">Touren</button>
              <button onClick={() => navigate('/calendar')} className="hover:text-white transition-colors text-white/90">Kalender</button>
              <button onClick={() => navigate('/import')} className="hover:text-white transition-colors text-white/90">Import</button>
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

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-normal text-gray-900 dark:text-white mb-2">Dashboard</h2>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => {
            const Icon = card.icon
            return (
              <div
                key={index}
                className="bg-white dark:bg-surface-dark rounded-lg p-6 border border-gray-200 dark:border-gray-800"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${card.iconBg}`}>
                    <Icon className={card.iconColor} size={24} strokeWidth={2} />
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                    {card.title}
                  </p>
                  <p className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{card.subtitle}</p>
                  <p className="text-sm font-semibold text-primary">{card.percentage}</p>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`${card.progressColor} h-2 rounded-full transition-all duration-500`}
                    style={{ width: card.percentage }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {/* Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((module) => {
            const Icon = module.icon
            return (
              <button
                key={module.path}
                onClick={() => navigate(module.path)}
                className="bg-white dark:bg-surface-dark rounded-lg p-6 border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-all text-left group"
              >
                <div className="flex items-start gap-4">
                  <div className={`p-4 rounded-lg ${module.iconBg} group-hover:scale-110 transition-transform`}>
                    <Icon className={`${module.iconColor}`} size={28} strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {module.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {module.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
