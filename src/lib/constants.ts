export const BIN_TYPES = {
  RESTMUELL: 'Restmüll',
  PAPIERTONNE: 'Papiertonne',
  BIOABFALL: 'Bioabfall',
  GELBER_SACK: 'Gelber Sack',
} as const

export const ROUTE_STATUS = {
  PLANNED: 'Geplant',
  IN_PROGRESS: 'In Bearbeitung',
  COMPLETED: 'Abgeschlossen',
} as const

export const CITIES = [
  'Bad Friedrichshall',
  'Heilbronn',
  'Neckarsulm',
  'Brackenheim',
  'Eppingen',
] as const

export const MUNICIPALITIES: Record<string, string[]> = {
  'Bad Friedrichshall': [
    'Duttenberg',
    'Hagenbach',
    'Jagstfeld',
    'Kochendorf',
    'Plattenwald',
  ],
  'Heilbronn': ['Böckingen', 'Sontheim', 'Neckargartach'],
  'Neckarsulm': ['Amorbach', 'Dahenfeld', 'Obereisesheim'],
  'Brackenheim': ['Botenheim', 'Hausen', 'Haberschlacht'],
  'Eppingen': ['Adelshofen', 'Elsenz', 'Kleingartach'],
}
