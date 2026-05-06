/**
 * Rule-based Itinerary Generator
 * Generates a day-wise travel plan from destination data and user preferences.
 */

const BUDGET_CONFIG = {
  low:    { hotelMaxPrice: 1500, label: 'Budget',    dailyCost: 2500  },
  medium: { hotelMaxPrice: 6000, label: 'Mid-Range', dailyCost: 7000  },
  high:   { hotelMaxPrice: 99999,label: 'Luxury',    dailyCost: 20000 },
}

const MEAL_SUGGESTIONS = {
  Delhi:    { breakfast: 'Paranthe Wali Gali, Chandni Chowk', lunch: 'Karim\'s near Jama Masjid', dinner: 'Bukhara at ITC Maurya (or local dhabas)' },
  Goa:      { breakfast: 'Café Bodega, Panaji', lunch: 'Fisherman\'s Wharf, Cavelossim', dinner: 'Thalassa, Vagator Beach' },
  Jaipur:   { breakfast: 'Rawat Misthan Bhandar (kachori)', lunch: 'Laxmi Misthan Bhandar (thali)', dinner: 'Suvarna Mahal at Rambagh' },
  Mumbai:   { breakfast: 'Cafe Mondegar, Colaba', lunch: 'Trishna (seafood)', dinner: 'Pav Bhaji at Juhu Chowpatty' },
  Kerala:   { breakfast: 'Puttu & Kadala at local eatery', lunch: 'Kayees Rahmathulla Hotel (biryani)', dinner: 'Dal Roti at Hotel Saravana Bhavan' },
  Manali:   { breakfast: 'Johnson Café', lunch: 'Drifter\'s Inn (pizza)', dinner: 'Lazy Dog Lounge, Old Manali' },
  Varanasi: { breakfast: 'Kachori sabzi at local stall', lunch: 'Aadha-Aadha, Lanka', dinner: 'Brown Bread Bakery, Assi Ghat area' },
  Agra:     { breakfast: 'Mama Chicken, Taj Ganj', lunch: 'Pind Baluchi (thali)', dinner: 'Esphahan at Amarvilas (splurge) / Dasaprakash' },
}

const DEFAULT_MEALS = {
  breakfast: 'Local breakfast café',
  lunch: 'Popular local restaurant',
  dinner: 'Recommended dinner spot',
}

/**
 * @param {Object} destination - Destination object from Firebase
 * @param {number} days        - Number of travel days
 * @param {string} budget      - 'low' | 'medium' | 'high'
 * @param {Array}  hotels      - All hotels from Firebase (filtered by location inside)
 * @returns {Object} Itinerary plan
 */
export function generateItinerary(destination, days, budget, hotels = []) {
  const cfg       = BUDGET_CONFIG[budget] || BUDGET_CONFIG.medium
  const daysNum   = Math.max(1, Math.min(parseInt(days, 10) || 3, 30))
  const meals     = MEAL_SUGGESTIONS[destination.name] || DEFAULT_MEALS

  // Filter suitable hotels
  const suitableHotels = hotels
    .filter(
      (h) =>
        h.location?.toLowerCase() === destination.name?.toLowerCase() &&
        h.price <= cfg.hotelMaxPrice,
    )
    .sort((a, b) => b.rating - a.rating)

  const recommendedHotel = suitableHotels[0] || null

  const attractions = destination.attractions || []
  const totalAttractions = attractions.length
  const perDay = Math.max(1, Math.ceil(totalAttractions / daysNum))

  // Build day-wise plan
  const days_plan = Array.from({ length: daysNum }, (_, i) => {
    const dayNumber = i + 1
    const start     = i * perDay
    const dayAttractions = attractions.slice(start, start + perDay)

    const morning   = dayAttractions[0] ? `Visit ${dayAttractions[0]}` : 'Leisurely morning walk & local exploration'
    const afternoon = dayAttractions[1] ? `Explore ${dayAttractions[1]}` : 'Shopping at local markets'
    const evening   = dayAttractions[2] ? `Evening at ${dayAttractions[2]}` : 'Sunset stroll & photography'

    const isFirstDay = dayNumber === 1
    const isLastDay  = dayNumber === daysNum

    const notes = []
    if (isFirstDay) notes.push('Check-in to hotel. Acclimatise to local culture.')
    if (isLastDay)  notes.push('Check-out. Pack souvenirs. Head to departure point.')

    return {
      day:        dayNumber,
      title:      `Day ${dayNumber}${isFirstDay ? ' — Arrival' : isLastDay ? ' — Departure' : ''}`,
      morning,
      afternoon,
      evening,
      breakfast:  meals.breakfast,
      lunch:      meals.lunch,
      dinner:     meals.dinner,
      estimatedDailyCost: cfg.dailyCost,
      notes,
    }
  })

  return {
    destination:      destination.name,
    destinationId:    destination.id,
    days:             daysNum,
    budget,
    budgetLabel:      cfg.label,
    recommendedHotel,
    days_plan,
    totalEstimatedCost: cfg.dailyCost * daysNum,
    generatedAt:      new Date().toISOString(),
    tips: [
      `Best time to visit ${destination.name}: ${destination.bestTime || 'Check local weather'}`,
      'Always carry cash — many local vendors do not accept cards.',
      'Book accommodation in advance during peak season.',
      'Learn a few basic Hindi phrases — locals appreciate the effort!',
    ],
  }
}
