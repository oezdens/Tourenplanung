import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import CustomerModal from '@/components/CustomerModal'
import TopNav from '@/components/TopNav'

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

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('customer_number', { ascending: true })

    if (error) {
      console.error('Error loading customers:', error)
    } else {
      setCustomers(data || [])
    }
  }

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.customer_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.street.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    if (confirm('Möchten Sie diesen Kunden wirklich löschen?')) {
      const { error } = await supabase.from('customers').delete().eq('id', id)
      
      if (error) {
        console.error('Error deleting customer:', error)
      } else {
        loadCustomers()
      }
    }
  }

  const getBinIcon = (bin: string) => {
    switch (bin) {
      case 'Restmüll': return '🗑️'
      case 'Papiertonne': return '📄'
      case 'Bioabfall': return '🌿'
      case 'Gelber Sack': return '🛍️'
      default: return '📦'
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <TopNav />
      
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-normal text-gray-900 dark:text-white mb-2">Kunden</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filteredCustomers.length} {filteredCustomers.length === 1 ? 'Kunde' : 'Kunden'}
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedCustomer(null)
              setIsModalOpen(true)
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors font-medium text-sm"
          >
            <Plus size={18} strokeWidth={2} />
            Neuer Kunde
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-primary/50 dark:focus:border-primary/50 transition-colors text-sm"
              placeholder="Kunde suchen..."
            />
          </div>
        </div>

        {/* Customers List */}
        <div className="space-y-3">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800">
              <p className="text-gray-400 dark:text-gray-600">
                {searchQuery ? 'Keine Kunden gefunden' : 'Noch keine Kunden vorhanden'}
              </p>
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                className="bg-white dark:bg-surface-dark rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:border-primary/30 dark:hover:border-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-base font-medium text-gray-900 dark:text-white">
                        {customer.name}
                      </h3>
                      <span className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full">
                        {customer.customer_number}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      {customer.street}, {customer.postal_code} {customer.city}
                    </p>
                    
                    {customer.bins.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {customer.bins.map((bin) => (
                          <span
                            key={bin}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300"
                          >
                            <span>{getBinIcon(bin)}</span>
                            <span>{bin}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setSelectedCustomer(customer)
                        setIsModalOpen(true)
                      }}
                      className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                      title="Bearbeiten"
                    >
                      <Edit2 size={18} strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => handleDelete(customer.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      title="Löschen"
                    >
                      <Trash2 size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && (
        <CustomerModal
          customer={selectedCustomer}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedCustomer(null)
          }}
          onSave={() => {
            loadCustomers()
            setIsModalOpen(false)
            setSelectedCustomer(null)
          }}
        />
      )}
    </div>
  )
}
