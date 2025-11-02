import { useState } from 'react'
import { Upload, Download, AlertCircle } from 'lucide-react'
import Papa from 'papaparse'
import { supabase } from '@/lib/supabase'
import { CITIES, MUNICIPALITIES } from '@/lib/constants'
import { format, parse } from 'date-fns'
import TopNav from '@/components/TopNav'

interface ImportRow {
  date: string
  binType: string
  status: 'valid' | 'error'
  error?: string
}

export default function ImportCSV() {
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedMunicipality, setSelectedMunicipality] = useState('')
  const [previewData, setPreviewData] = useState<ImportRow[]>([])
  const [isImporting, setIsImporting] = useState(false)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    Papa.parse(file, {
      header: true,
      delimiter: ';',
      complete: (results) => {
        processCSVData(results.data)
      },
      error: (error) => {
        console.error('CSV Parse Error:', error)
      },
    })
  }

  const processCSVData = (data: any[]) => {
    const preview: ImportRow[] = []
    
    // Process each row
    data.forEach((row: any) => {
      Object.entries(row).forEach(([binType, dateStr]) => {
        if (dateStr && binType !== '') {
          try {
            // Try to parse the date
            const parsedDate = parse(dateStr as string, 'dd.MM.yyyy', new Date())
            
            if (isNaN(parsedDate.getTime())) {
              preview.push({
                date: dateStr as string,
                binType,
                status: 'error',
                error: 'Ungültiges Datumsformat',
              })
            } else {
              preview.push({
                date: format(parsedDate, 'dd.MM.yyyy'),
                binType,
                status: 'valid',
              })
            }
          } catch (error) {
            preview.push({
              date: dateStr as string,
              binType,
              status: 'error',
              error: 'Fehler beim Parsen des Datums',
            })
          }
        }
      })
    })

    setPreviewData(preview)
  }

  const handleImport = async () => {
    if (!selectedCity || !selectedMunicipality) {
      alert('Bitte wählen Sie Stadt und Gemeinde aus')
      return
    }

    const validRows = previewData.filter((row) => row.status === 'valid')
    
    if (validRows.length === 0) {
      alert('Keine gültigen Daten zum Importieren')
      return
    }

    setIsImporting(true)

    try {
      const dataToInsert = validRows.map((row) => ({
        city: selectedCity,
        municipality: selectedMunicipality,
        bin_type: row.binType,
        collection_date: format(parse(row.date, 'dd.MM.yyyy', new Date()), 'yyyy-MM-dd'),
      }))

      const { error } = await supabase.from('schedules').insert(dataToInsert)

      if (error) {
        console.error('Import Error:', error)
        alert('Fehler beim Importieren der Daten')
      } else {
        alert(`${validRows.length} Termine erfolgreich importiert!`)
        setPreviewData([])
        setSelectedCity('')
        setSelectedMunicipality('')
      }
    } catch (error) {
      console.error('Import Error:', error)
      alert('Fehler beim Importieren der Daten')
    } finally {
      setIsImporting(false)
    }
  }

  const hasErrors = previewData.some((row) => row.status === 'error')

  const handleDownloadTemplate = () => {
    const link = document.createElement('a')
    link.href = '/vorlage-abfuhrtermine.csv'
    link.download = 'vorlage-abfuhrtermine.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <TopNav />
      
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-normal text-gray-900 dark:text-white">CSV Import</h2>
          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-surface-dark text-primary border border-primary rounded-lg hover:bg-primary/10 transition-colors font-medium text-sm">
            <Download size={18} strokeWidth={2} />
            Vorlage herunterladen
          </button>
        </div>

        {/* City and Municipality Selection */}
        <div className="bg-white dark:bg-surface-dark p-6 rounded-lg border border-gray-200 dark:border-gray-800 mb-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            1. Stadt und Gemeinde auswählen
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Stadt
              </label>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value)
                  setSelectedMunicipality('')
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">Bitte auswählen...</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Gemeinde/Ortsteil
              </label>
              <select
                value={selectedMunicipality}
                onChange={(e) => setSelectedMunicipality(e.target.value)}
                disabled={!selectedCity}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Bitte auswählen...</option>
                {selectedCity &&
                  MUNICIPALITIES[selectedCity]?.map((municipality) => (
                    <option key={municipality} value={municipality}>
                      {municipality}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white dark:bg-surface-dark p-4 rounded-lg border border-gray-200 dark:border-gray-800 mb-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 px-2">
            2. CSV-Datei hochladen
          </h2>
          <div className="flex flex-col items-center gap-6 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 px-6 py-14">
            <div className="flex max-w-[480px] flex-col items-center gap-2">
              <p className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] max-w-[480px] text-center">
                Ziehen Sie Ihre CSV-Datei hierher oder klicken Sie, um eine Datei auszuwählen
              </p>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-normal leading-normal max-w-[480px] text-center">
                Laden Sie eine CSV-Datei mit den Mülltonnen-Terminen hoch, um sie in WasteRoute zu importieren.
              </p>
            </div>
            <label className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-bold leading-normal hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              <Upload size={20} className="mr-2" />
              <span className="truncate">Datei auswählen</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Preview Table */}
        {previewData.length > 0 && (
          <div className="mt-8">
            <h2 className="text-gray-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">
              Vorschau der importierten Daten
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base font-normal leading-normal pb-3 pt-1 px-4">
              Überprüfen Sie die importierten Daten auf Fehler, bevor Sie sie endgültig speichern.
            </p>
            <div className="overflow-x-auto bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-800">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Datum
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Mülltonnen-Typ
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr
                      key={index}
                      className={
                        row.status === 'error'
                          ? 'bg-red-50 border-b dark:bg-red-900/20 dark:border-gray-700'
                          : 'bg-white border-b dark:bg-gray-800 dark:border-gray-700'
                      }
                    >
                      <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                        {row.date}
                      </td>
                      <td className="px-6 py-4">{row.binType}</td>
                      <td className="px-6 py-4">
                        {row.status === 'valid' ? (
                          <span className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-900 dark:text-green-300">
                            Gültig
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-900 dark:text-red-300">
                              Fehler
                            </span>
                            <span title={row.error}>
                              <AlertCircle size={16} className="text-red-500" />
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-end gap-4">
              <button
                onClick={() => setPreviewData([])}
                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-bold leading-normal hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                <span className="truncate">Abbrechen</span>
              </button>
              <button
                onClick={handleImport}
                disabled={hasErrors || !selectedCity || !selectedMunicipality || isImporting}
                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold leading-normal hover:bg-primary-hover transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <span className="truncate">
                  {isImporting ? 'Importiere...' : 'Importieren'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
