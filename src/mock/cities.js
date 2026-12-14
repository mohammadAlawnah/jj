/**
 * The 20 monitored US cities — the product's fixed coverage scope.
 * Coordinates are city-centre approximations used by the Leaflet map.
 * `baselineC` seeds the mock generator with a realistic December climate so
 * demonstration data is plausible rather than random noise.
 */

export const CITIES = [
  {
    id: 'new-york-ny',
    name: 'New York',
    state: 'New York',
    stateCode: 'NY',
    lat: 40.7128,
    lng: -74.006,
    baselineC: 5,
    humidityBias: 6,
  },
  {
    id: 'los-angeles-ca',
    name: 'Los Angeles',
    state: 'California',
    stateCode: 'CA',
    lat: 34.0522,
    lng: -118.2437,
    baselineC: 15,
    humidityBias: 2,
  },
  {
    id: 'chicago-il',
    name: 'Chicago',
    state: 'Illinois',
    stateCode: 'IL',
    lat: 41.8781,
    lng: -87.6298,
    baselineC: -1,
    humidityBias: 4,
  },
  {
    id: 'houston-tx',
    name: 'Houston',
    state: 'Texas',
    stateCode: 'TX',
    lat: 29.7604,
    lng: -95.3698,
    baselineC: 14,
    humidityBias: 10,
  },
  {
    id: 'phoenix-az',
    name: 'Phoenix',
    state: 'Arizona',
    stateCode: 'AZ',
    lat: 33.4484,
    lng: -112.074,
    baselineC: 13,
    humidityBias: -12,
  },
  {
    id: 'philadelphia-pa',
    name: 'Philadelphia',
    state: 'Pennsylvania',
    stateCode: 'PA',
    lat: 39.9526,
    lng: -75.1652,
    baselineC: 5,
    humidityBias: 3,
  },
  {
    id: 'san-antonio-tx',
    name: 'San Antonio',
    state: 'Texas',
    stateCode: 'TX',
    lat: 29.4241,
    lng: -98.4936,
    baselineC: 13,
    humidityBias: 4,
  },
  {
    id: 'san-diego-ca',
    name: 'San Diego',
    state: 'California',
    stateCode: 'CA',
    lat: 32.7157,
    lng: -117.1611,
    baselineC: 15,
    humidityBias: 4,
  },
  {
    id: 'dallas-tx',
    name: 'Dallas',
    state: 'Texas',
    stateCode: 'TX',
    lat: 32.7767,
    lng: -96.797,
    baselineC: 11,
    humidityBias: 2,
  },
  {
    id: 'san-jose-ca',
    name: 'San Jose',
    state: 'California',
    stateCode: 'CA',
    lat: 37.3382,
    lng: -121.8863,
    baselineC: 12,
    humidityBias: 0,
  },
  {
    id: 'austin-tx',
    name: 'Austin',
    state: 'Texas',
    stateCode: 'TX',
    lat: 30.2672,
    lng: -97.7431,
    baselineC: 12,
    humidityBias: 3,
  },
  {
    id: 'jacksonville-fl',
    name: 'Jacksonville',
    state: 'Florida',
    stateCode: 'FL',
    lat: 30.3322,
    lng: -81.6557,
    baselineC: 16,
    humidityBias: 8,
  },
  {
    id: 'columbus-oh',
    name: 'Columbus',
    state: 'Ohio',
    stateCode: 'OH',
    lat: 39.9612,
    lng: -82.9988,
    baselineC: 2,
    humidityBias: 4,
  },
  {
    id: 'indianapolis-in',
    name: 'Indianapolis',
    state: 'Indiana',
    stateCode: 'IN',
    lat: 39.7684,
    lng: -86.1581,
    baselineC: 1,
    humidityBias: 4,
  },
  {
    id: 'charlotte-nc',
    name: 'Charlotte',
    state: 'North Carolina',
    stateCode: 'NC',
    lat: 35.2271,
    lng: -80.8431,
    baselineC: 8,
    humidityBias: 3,
  },
  {
    id: 'seattle-wa',
    name: 'Seattle',
    state: 'Washington',
    stateCode: 'WA',
    lat: 47.6062,
    lng: -122.3321,
    baselineC: 6,
    humidityBias: 12,
  },
  {
    id: 'denver-co',
    name: 'Denver',
    state: 'Colorado',
    stateCode: 'CO',
    lat: 39.7392,
    lng: -104.9903,
    baselineC: 1,
    humidityBias: -8,
  },
  {
    id: 'boston-ma',
    name: 'Boston',
    state: 'Massachusetts',
    stateCode: 'MA',
    lat: 42.3601,
    lng: -71.0589,
    baselineC: 3,
    humidityBias: 5,
  },
  {
    id: 'miami-fl',
    name: 'Miami',
    state: 'Florida',
    stateCode: 'FL',
    lat: 25.7617,
    lng: -80.1918,
    baselineC: 24,
    humidityBias: 12,
  },
  {
    id: 'minneapolis-mn',
    name: 'Minneapolis',
    state: 'Minnesota',
    stateCode: 'MN',
    lat: 44.978,
    lng: -93.265,
    baselineC: -6,
    humidityBias: 2,
  },
]

export const CITY_IDS = CITIES.map((city) => city.id)

export function findCity(cityId) {
  const normalized = String(cityId ?? '').trim().toLowerCase()
  return (
    CITIES.find((city) => city.id === normalized) ??
    CITIES.find((city) => city.name.toLowerCase() === normalized) ??
    null
  )
}

export function cityLabel(city) {
  return city ? `${city.name}, ${city.stateCode}` : '—'
}
