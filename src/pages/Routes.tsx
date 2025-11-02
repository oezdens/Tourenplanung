import { useState, useEffect } from 'react'
import { FileDown, MapPin, CheckCircle, ArrowRight, TrendingUp, Calendar, Route as RouteIcon } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { format, parseISO } from 'date-fns'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import TopNav from '@/components/TopNav'

interface Route {
  id: string
  name: string
  date: string
  status: string
  customers: string[]
}

interface Customer {
  id: string
  customer_number: string
  name: string
  street: string
  city: string
  postal_code: string
}

export default function Routes() {
  const [routes, setRoutes] = useState<Route[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [expandedRouteId, setExpandedRouteId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<'Alle' | 'Geplant' | 'Abgeschlossen'>('Alle')

  useEffect(() => {
    loadRoutes()
    loadCustomers()
  }, [])

  const loadRoutes = async () => {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      console.error('Error loading routes:', error)
    } else {
      setRoutes(data || [])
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

  const getCustomerDetails = (customerId: string) => {
    return customers.find((c) => c.id === customerId)
  }

  // Simulate distance calculation (in real scenario, would use geocoding API)
  const getEstimatedDistance = (index: number, totalCustomers: number): string => {
    if (index === 0) return '5.2 km' // From start to first customer
    if (index === totalCustomers) return '5.2 km' // From last customer back to start
    const distances = ['2.3 km', '1.8 km', '3.1 km', '2.7 km', '1.5 km', '2.9 km']
    return distances[index % distances.length]
  }

  const calculateTotalDistance = (route: Route): number => {
    let total = 5.2 // Start to first customer
    const distances = [2.3, 1.8, 3.1, 2.7, 1.5, 2.9]
    for (let i = 1; i < route.customers.length; i++) {
      total += distances[i % distances.length]
    }
    total += 5.2 // Return to start
    return Math.round(total * 10) / 10
  }

  const calculateFuelCost = (distanceKm: number): number => {
    const consumption = 8 // Liter per 100km
    const pricePerLiter = 1.50 // Euro
    const fuelNeeded = (distanceKm / 100) * consumption
    return Math.round(fuelNeeded * pricePerLiter * 100) / 100
  }

  const toggleRoute = (routeId: string) => {
    setExpandedRouteId(expandedRouteId === routeId ? null : routeId)
  }

  const updateRouteStatus = async (routeId: string, newStatus: string) => {
    const { error } = await supabase
      .from('routes')
      .update({ status: newStatus })
      .eq('id', routeId)

    if (error) {
      console.error('Error updating route status:', error)
    } else {
      loadRoutes()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Abgeschlossen':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
      case 'In Bearbeitung':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
      case 'Geplant':
        return 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
      default:
        return 'bg-gray-50 text-gray-600'
    }
  }

  const exportRouteToPDF = (route: Route) => {
    const doc = new jsPDF()
    
    // Title - minimalistisch
    doc.setFontSize(16)
    doc.setFont('helvetica', 'normal')
    doc.text(route.name, 14, 20)
    
    // Metadata
    const totalKm = calculateTotalDistance(route)
    const fuelCost = calculateFuelCost(totalKm)
    
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`Datum: ${format(parseISO(route.date), 'dd.MM.yyyy')}`, 14, 30)
    doc.text(`Status: ${route.status}`, 14, 36)
    doc.text(`Start: Dieselstraße 12, Heilbronn`, 14, 42)
    doc.text(`Gesamtstrecke: ${totalKm} km`, 14, 48)
    doc.text(`Spritkosten: €${fuelCost.toFixed(2)} (8L/100km @ €1,50/L)`, 14, 54)
    
    // Horizontal line
    doc.setDrawColor(230)
    doc.line(14, 60, 196, 60)
    
    // Customer table
    const tableData = route.customers.map((customerId, index) => {
      const customer = getCustomerDetails(customerId)
      const distance = getEstimatedDistance(index, route.customers.length)
      return [
        index + 1,
        customer?.customer_number || '-',
        customer?.name || '-',
        customer?.street || '-',
        `${customer?.postal_code || ''} ${customer?.city || ''}`,
        distance,
      ]
    })
    
    // Add return trip
    tableData.push([
      '',
      '',
      'Zurück zum Start',
      'Dieselstraße 12',
      'Heilbronn',
      '5.2 km'
    ])

    ;(doc as any).autoTable({
      startY: 66,
      head: [['#', 'Kd.Nr.', 'Name', 'Straße', 'Ort', 'Distanz']],
      body: tableData,
      theme: 'plain',
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: { 
        fillColor: [250, 250, 250],
        textColor: [60, 60, 60],
        fontStyle: 'normal',
        lineWidth: 0.1,
        lineColor: [230, 230, 230],
      },
      bodyStyles: {
        lineWidth: 0.1,
        lineColor: [240, 240, 240],
      },
    })

    // Save PDF
    doc.save(`${route.name.replace(/\s+/g, '_')}.pdf`)
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <TopNav />
      
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-normal text-gray-900 dark:text-white mb-2">Touren</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Verwalten Sie Ihre Touren und Routen
          </p>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Total Routes */}
          <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase">Gesamt Touren</h3>
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <RouteIcon size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">
              {routes.length}
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: '100%' }}
              ></div>
            </div>
          </div>

          {/* Planned Routes */}
          <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase">Geplant</h3>
              <div className="p-2 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
                <Calendar size={20} className="text-cyan-600 dark:text-cyan-400" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">
              {routes.filter(r => r.status === 'Geplant').length}
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-cyan-500 h-2 rounded-full transition-all"
                style={{ 
                  width: `${routes.length > 0 ? (routes.filter(r => r.status === 'Geplant').length / routes.length) * 100 : 0}%` 
                }}
              ></div>
            </div>
          </div>

          {/* Completed Routes */}
          <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase">Abgeschlossen</h3>
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <TrendingUp size={20} className="text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">
              {routes.filter(r => r.status === 'Abgeschlossen').length}
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ 
                  width: `${routes.length > 0 ? (routes.filter(r => r.status === 'Abgeschlossen').length / routes.length) * 100 : 0}%` 
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilterStatus('Alle')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              filterStatus === 'Alle'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Alle ({routes.length})
          </button>
          <button
            onClick={() => setFilterStatus('Geplant')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              filterStatus === 'Geplant'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Geplant ({routes.filter(r => r.status === 'Geplant').length})
          </button>
          <button
            onClick={() => setFilterStatus('Abgeschlossen')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              filterStatus === 'Abgeschlossen'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Abgeschlossen ({routes.filter(r => r.status === 'Abgeschlossen').length})
          </button>
        </div>

        {/* Routes Grid */}
        <div className="space-y-3">
          {routes.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-400 dark:text-gray-600">
                Noch keine Touren vorhanden
              </p>
            </div>
          ) : (
            routes
              .filter(route => filterStatus === 'Alle' || route.status === filterStatus)
              .map((route) => {
              const isExpanded = expandedRouteId === route.id
              const totalKm = calculateTotalDistance(route)
              const fuelCost = calculateFuelCost(totalKm)
              
              return (
                <div
                  key={route.id}
                  className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden transition-all"
                >
                  {/* Header - Clickable */}
                  <div
                    onClick={() => toggleRoute(route.id)}
                    className="p-5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-base font-medium text-gray-900 dark:text-white">
                            {route.name}
                          </h3>
                          <span
                            className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(
                              route.status
                            )}`}
                          >
                            {route.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>{format(parseISO(route.date), 'dd.MM.yyyy')}</span>
                          <span>•</span>
                          <span>{route.customers.length} Stopps</span>
                          <span>•</span>
                          <span>{totalKm} km</span>
                          <span>•</span>
                          <span className="text-cyan-600 dark:text-cyan-400 font-medium">€{fuelCost.toFixed(2)} Sprit</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {route.status !== 'Abgeschlossen' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              updateRouteStatus(route.id, 'Abgeschlossen')
                            }}
                            className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-all"
                            title="Als abgeschlossen markieren"
                          >
                            <CheckCircle size={20} strokeWidth={1.5} />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            exportRouteToPDF(route)
                          }}
                          className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                          title="PDF exportieren"
                        >
                          <FileDown size={20} strokeWidth={1.5} />
                        </button>
                        <div className={`p-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                          <ArrowRight size={20} className="text-gray-400" strokeWidth={1.5} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/30 p-6">
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin size={16} className="text-gray-500" strokeWidth={1.5} />
                              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Startpunkt
                              </h4>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 ml-6">
                              Dieselstraße 12, Heilbronn
                            </p>
                          </div>

                          <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg border border-cyan-200 dark:border-cyan-800">
                            <h4 className="text-xs text-cyan-700 dark:text-cyan-400 uppercase mb-1">Gesamtstrecke</h4>
                            <p className="text-2xl font-semibold text-cyan-900 dark:text-cyan-300">{totalKm} km</p>
                          </div>

                          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                            <h4 className="text-xs text-green-700 dark:text-green-400 uppercase mb-1">Spritkosten</h4>
                            <p className="text-2xl font-semibold text-green-900 dark:text-green-300">€{fuelCost.toFixed(2)}</p>
                            <p className="text-xs text-green-600 dark:text-green-500 mt-1">8L/100km @ €1,50/L</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Route ({route.customers.length} Stopps)
                          </h3>

                          <div className="space-y-2">
                            {route.customers.map((customerId, index) => {
                              const customer = getCustomerDetails(customerId)
                              const distance = getEstimatedDistance(index, route.customers.length)
                              return (
                                <div key={customerId}>
                                  {index === 0 && (
                                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-2">
                                      <MapPin size={14} className="text-blue-600" strokeWidth={2} />
                                      <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                                        Start: Dieselstraße 12, Heilbronn
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex items-start gap-3 p-3 bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-center w-6 h-6 bg-primary text-white rounded-full text-xs font-medium flex-shrink-0">
                                      {index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {customer?.name || 'Unbekannt'}
                                      </p>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {customer?.street}
                                      </p>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {customer?.postal_code} {customer?.city}
                                      </p>
                                    </div>
                                  </div>
                                  {index < route.customers.length && (
                                    <div className="flex items-center gap-2 py-2 pl-9">
                                      <ArrowRight size={14} className="text-primary" strokeWidth={2} />
                                      <span className="text-xs font-medium text-primary">{distance}</span>
                                    </div>
                                  )}
                                  {index === route.customers.length - 1 && (
                                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg mt-2">
                                      <MapPin size={14} className="text-blue-600" strokeWidth={2} />
                                      <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                                        Zurück: Dieselstraße 12, Heilbronn
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>

                        <button
                          onClick={() => exportRouteToPDF(route)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl hover:from-cyan-600 hover:to-blue-600 transition-colors font-medium text-sm shadow-lg"
                        >
                          <FileDown size={18} strokeWidth={1.5} />
                          PDF exportieren
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}
          
          {routes.filter(route => filterStatus === 'Alle' || route.status === filterStatus).length === 0 && routes.length > 0 && (
            <div className="text-center py-16">
              <p className="text-gray-400 dark:text-gray-600">
                Keine Touren mit Status "{filterStatus}" vorhanden
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
