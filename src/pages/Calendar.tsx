import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, MapPin, Loader2, Calendar as CalendarIcon, Users, Navigation } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { optimizeRoute, formatDistance, formatDuration, calculateRouteStats } from '@/lib/routeOptimization'
import TopNav from '@/components/TopNav'

interface Schedule {
  id: string
  city: string
  municipality: string
  bin_type: string
  collection_date: string
}

interface Customer {
  id: string
  customer_number: string
  name: string
  street: string
  city: string
  municipality: string
  postal_code: string
  bins: string[]
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [optimizedRoute, setOptimizedRoute] = useState<any[]>([])
  const [showOptimization, setShowOptimization] = useState(false)
  const [addedMap, setAddedMap] = useState<Record<string, string[]>>({})

  useEffect(() => {
    loadSchedules()
    loadCustomers()
  }, [currentDate])

  const loadSchedules = async () => {
    const start = format(startOfMonth(currentDate), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentDate), 'yyyy-MM-dd')

    const { data, error } = await supabase
      .from('schedules')
      .select('*')
      .gte('collection_date', start)
      .lte('collection_date', end)

    if (error) {
      console.error('Error loading schedules:', error)
    } else {
      setSchedules(data || [])
    }
  }

  const loadCustomers = async () => {
    const { data, error } = await supabase.from('customers').select('*')

    if (error) {
      console.error('Error loading customers:', error)
    } else {
      setCustomers(data || [])
    }
  }

  const getSchedulesForDate = (date: Date) => {
    return schedules.filter((schedule) =>
      isSameDay(parseISO(schedule.collection_date), date)
    )
  }

  const getCustomersForDate = (date: Date) => {
    const daySchedules = getSchedulesForDate(date)
    return customers.filter((customer) => {
      return daySchedules.some((schedule) => {
        return (
          schedule.city === customer.city &&
          schedule.municipality === customer.municipality &&
          customer.bins.includes(schedule.bin_type)
        )
      })
    })
  }

  // Group customers by municipality and city for clearer display
  const groupCustomers = (list: Customer[]) => {
    const map = new Map<string, { municipality: string; city: string; customers: Customer[] }>()
    list.forEach((c) => {
      const key = `${c.municipality}||${c.city}`
      if (!map.has(key)) {
        map.set(key, { municipality: c.municipality, city: c.city, customers: [] })
      }
      map.get(key)!.customers.push(c)
    })
    return Array.from(map.values())
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const handleOptimizeRoute = async () => {
    if (selectedCustomers.length === 0) {
      alert('Bitte wählen Sie mindestens einen Kunden aus')
      return
    }

    setIsOptimizing(true)
    setShowOptimization(true)

    try {
      const selectedCustomerData = customers.filter((c) =>
        selectedCustomers.includes(c.id)
      )

      const optimized = await optimizeRoute(selectedCustomerData)
      setOptimizedRoute(optimized)
    } catch (error) {
      console.error('Error optimizing route:', error)
      alert('Fehler bei der Routenoptimierung')
    } finally {
      setIsOptimizing(false)
    }
  }

  const handleCreateRoute = async () => {
    if (selectedCustomers.length === 0) {
      alert('Bitte wählen Sie mindestens einen Kunden aus')
      return
    }

    if (!selectedDate) {
      alert('Bitte wählen Sie ein Datum aus')
      return
    }

    const routeName = `Tour ${format(selectedDate, 'dd.MM.yyyy')}`

    // Use optimized order if available
    const customerOrder = optimizedRoute.length > 0
      ? optimizedRoute.map((stop) => stop.customer.id)
      : selectedCustomers

    const { error } = await supabase.from('routes').insert({
      name: routeName,
      date: format(selectedDate, 'yyyy-MM-dd'),
      status: 'Geplant',
      customers: customerOrder,
    })

    if (error) {
      console.error('Error creating route:', error)
      alert('Fehler beim Erstellen der Tour')
    } else {
      alert('Tour erfolgreich erstellt!')
      setSelectedCustomers([])
      setOptimizedRoute([])
      setShowOptimization(false)
      // remember which customers were added for this date to show a badge
      if (selectedDate) {
        const key = format(selectedDate, 'yyyy-MM-dd')
        setAddedMap((prev) => ({ ...prev, [key]: customerOrder }))
      }
    }
  }

  const getBinTypesForDate = (date: Date) => {
    const daySchedules = getSchedulesForDate(date)
    return [...new Set(daySchedules.map((s) => s.bin_type))]
  }

  const getBinColor = (binType: string) => {
    const colors: Record<string, string> = {
      'Restmüll': 'bg-gray-700 text-white',
      'Papiertonne': 'bg-blue-500 text-white',
      'Bioabfall': 'bg-green-600 text-white',
      'Gelber Sack': 'bg-yellow-400 text-gray-900',
    }
    return colors[binType] || 'bg-gray-400 text-white'
  }

  const getBinIcon = (binType: string) => {
    const icons: Record<string, string> = {
      'Restmüll': '🗑️',
      'Papiertonne': '📄',
      'Bioabfall': '🌿',
      'Gelber Sack': '🛍️',
    }
    return icons[binType] || '🗑️'
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <TopNav />
      
      <div className="max-w-7xl mx-auto px-8 py-8">
        <h2 className="text-3xl font-normal text-gray-900 dark:text-white mb-8">Kalender & Tourenplanung</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compact Calendar - Left Side */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handlePreviousMonth}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {format(currentDate, 'MMMM yyyy', { locale: de })}
                </h2>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {/* Day Headers */}
                {['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'].map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-bold text-gray-500 dark:text-gray-400 py-2"
                  >
                    {day}
                  </div>
                ))}

                {/* Empty cells */}
                {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}

                {/* Calendar Days */}
                {daysInMonth.map((day) => {
                  const daySchedules = getSchedulesForDate(day)
                  const binTypes = getBinTypesForDate(day)
                  const hasSchedules = daySchedules.length > 0
                  const isSelected = selectedDate && isSameDay(day, selectedDate)

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDate(day)}
                      className={`
                        aspect-square p-1 rounded-lg text-xs font-semibold transition-all relative
                        ${isSelected 
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg scale-105' 
                          : hasSchedules
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 text-gray-900 dark:text-white hover:bg-emerald-100 dark:hover:bg-emerald-900/30'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                        }
                      `}
                    >
                      <div className="flex flex-col items-center justify-center h-full">
                        <span className="mb-1">{format(day, 'd')}</span>
                        {hasSchedules && !isSelected && (
                          <div className="flex gap-0.5">
                            {binTypes.slice(0, 3).map((type, idx) => (
                              <div
                                key={idx}
                                className="w-1 h-1 rounded-full bg-emerald-500"
                                title={type}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-3">
                  Legende
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded bg-emerald-500" />
                    <span className="text-gray-600 dark:text-gray-400">Abholtermine</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded bg-gradient-to-br from-emerald-500 to-emerald-600" />
                    <span className="text-gray-600 dark:text-gray-400">Ausgewählt</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customers List - Right Side (Larger) */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              <div className="mb-6">
                <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                  {selectedDate
                    ? format(selectedDate, 'dd. MMMM yyyy', { locale: de })
                    : 'Datum auswählen'}
                </h3>
                {selectedDate && getBinTypesForDate(selectedDate).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {getBinTypesForDate(selectedDate).map((type) => (
                      <span
                        key={type}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${getBinColor(type)} border`}
                      >
                        <span>{getBinIcon(type)}</span>
                        {type}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {selectedDate ? (
                <>
                  <div className="space-y-2 mb-6 max-h-96 overflow-y-auto">
                    {(() => {
                      const customersForDate = getCustomersForDate(selectedDate)
                      if (customersForDate.length === 0) {
                        return (
                          <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                              <Users size={32} className="text-gray-400" />
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Keine Kunden für dieses Datum
                            </p>
                          </div>
                        )
                      }

                      const groups = groupCustomers(customersForDate)

                      return groups.map((group) => (
                        <div key={`${group.municipality}-${group.city}`} className="mb-4">
                          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                            {group.municipality} — {group.city}
                          </h4>
                          <div className="space-y-2">
                            {group.customers.map((customer) => (
                              <label
                                key={customer.id}
                                className={`relative flex items-start gap-4 p-4 rounded-lg cursor-pointer transition-all border ${
                                  selectedCustomers.includes(customer.id)
                                    ? 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-300 dark:border-cyan-700'
                                    : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                              >
                                {/* badge for customers already added to a route on this date */}
                                {selectedDate && addedMap[format(selectedDate, 'yyyy-MM-dd')]?.includes(customer.id) && (
                                  <div className="absolute top-3 right-3 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 text-xs font-semibold px-2 py-0.5 rounded">
                                    Bereits zur Tour hinzugefügt
                                  </div>
                                )}
                                <input
                                  type="checkbox"
                                  checked={selectedCustomers.includes(customer.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedCustomers([...selectedCustomers, customer.id])
                                    } else {
                                      setSelectedCustomers(
                                        selectedCustomers.filter((id) => id !== customer.id)
                                      )
                                    }
                                  }}
                                  className="mt-1 w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500 focus:ring-2"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-gray-900 dark:text-white mb-1 truncate">
                                    {customer.name}
                                  </p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                    {customer.street}
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {customer.bins.map((bin) => (
                                      <span
                                        key={bin}
                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${getBinColor(bin)} border`}
                                      >
                                        <span>{getBinIcon(bin)}</span>
                                        {bin}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))
                    })()}
                  </div>

                  {selectedCustomers.length > 0 && (
                    <div className="space-y-3">
                      <button
                        onClick={handleOptimizeRoute}
                        disabled={isOptimizing}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {isOptimizing ? (
                          <>
                            <Loader2 size={20} className="animate-spin" />
                            Optimiere Route...
                          </>
                        ) : (
                          <>
                            <MapPin size={20} />
                            Route optimieren ({selectedCustomers.length})
                          </>
                        )}
                      </button>

                      {showOptimization && optimizedRoute.length > 0 && (
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 p-5 rounded-xl border-2 border-blue-200 dark:border-blue-700">
                          <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                            <Navigation size={16} />
                            Optimierte Route
                          </h4>
                          <div className="space-y-2 text-sm mb-4">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 dark:text-gray-300">
                                Startpunkt:
                              </span>
                              <span className="font-bold text-gray-900 dark:text-white">
                                Dieselstraße 12
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 dark:text-gray-300">
                                Gesamtstrecke:
                              </span>
                              <span className="font-bold text-blue-600 dark:text-blue-400">
                                {formatDistance(calculateRouteStats(optimizedRoute).totalDistance)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 dark:text-gray-300">
                                Geschätzte Zeit:
                              </span>
                              <span className="font-bold text-blue-600 dark:text-blue-400">
                                {formatDuration(calculateRouteStats(optimizedRoute).totalDuration)}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {optimizedRoute.map((stop, index) => (
                              <div
                                key={stop.customer.id}
                                className="flex items-start gap-2 text-xs bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm"
                              >
                                <span className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-full text-[10px] font-black flex-shrink-0">
                                  {index + 1}
                                </span>
                                <div className="flex-1">
                                  <p className="font-bold text-gray-900 dark:text-white">
                                    {stop.customer.name}
                                  </p>
                                  <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                    <span>{formatDistance(stop.distance)}</span>
                                    <span>•</span>
                                    <span>{formatDuration(stop.duration)}</span>
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={handleCreateRoute}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg font-bold"
                      >
                        <Plus size={20} />
                        Tour erstellen
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                    <CalendarIcon size={32} className="text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Wählen Sie ein Datum aus
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
