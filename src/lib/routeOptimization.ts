// Route optimization utilities
const START_ADDRESS = 'Dieselstraße 12, Heilbronn, Deutschland'

interface Coordinates {
  lat: number
  lon: number
}

interface Customer {
  id: string
  name: string
  street: string
  city: string
  postal_code: string
}

interface RouteStop {
  customer: Customer
  distance: number
  duration: number
  order: number
}

// Geocode address to coordinates using Nominatim (OpenStreetMap)
export async function geocodeAddress(address: string): Promise<Coordinates | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    )
    const data = await response.json()
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
      }
    }
    return null
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371 // Earth radius in km
  const dLat = toRad(coord2.lat - coord1.lat)
  const dLon = toRad(coord2.lon - coord1.lon)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  return distance
}

function toRad(value: number): number {
  return (value * Math.PI) / 180
}

// Optimize route using Nearest Neighbor algorithm
export async function optimizeRoute(
  customers: Customer[]
): Promise<RouteStop[]> {
  if (customers.length === 0) return []

  // Geocode start point
  const startCoords = await geocodeAddress(START_ADDRESS)
  if (!startCoords) {
    throw new Error('Could not geocode start address')
  }

  // Geocode all customer addresses
  const customerCoords: Array<{ customer: Customer; coords: Coordinates }> = []
  
  for (const customer of customers) {
    const address = `${customer.street}, ${customer.postal_code} ${customer.city}, Deutschland`
    const coords = await geocodeAddress(address)
    
    if (coords) {
      customerCoords.push({ customer, coords })
    }
    
    // Add delay to respect API rate limits
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  // Nearest Neighbor algorithm
  const route: RouteStop[] = []
  const unvisited = [...customerCoords]
  let currentPosition = startCoords
  let totalDistance = 0

  while (unvisited.length > 0) {
    let nearestIndex = 0
    let nearestDistance = Infinity

    // Find nearest unvisited customer
    for (let i = 0; i < unvisited.length; i++) {
      const distance = calculateDistance(currentPosition, unvisited[i].coords)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = i
      }
    }

    const nearest = unvisited[nearestIndex]
    totalDistance += nearestDistance

    route.push({
      customer: nearest.customer,
      distance: nearestDistance,
      duration: Math.round((nearestDistance / 50) * 60), // Assuming 50 km/h average
      order: route.length + 1,
    })

    currentPosition = nearest.coords
    unvisited.splice(nearestIndex, 1)
  }

  return route
}

// Calculate total route statistics
export function calculateRouteStats(route: RouteStop[]): {
  totalDistance: number
  totalDuration: number
  customerCount: number
} {
  const totalDistance = route.reduce((sum, stop) => sum + stop.distance, 0)
  const totalDuration = route.reduce((sum, stop) => sum + stop.duration, 0)

  return {
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalDuration: Math.round(totalDuration),
    customerCount: route.length,
  }
}

// Format distance for display
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${km.toFixed(1)} km`
}

// Format duration for display
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (hours > 0) {
    return `${hours}h ${mins}min`
  }
  return `${mins}min`
}
