/**
 * Rule-based Chatbot Engine
 * Matches user messages to Firebase QA entries using keyword scoring.
 */

const FALLBACK_RESPONSES = [
  "I can help you explore destinations, find hotels, and plan your trip! 🌍 Try asking about a specific city like 'best time to visit Goa' or 'things to do in Jaipur'.",
  "Hmm, I'm not sure about that. Try asking: 'how to reach Manali', 'cheap hotels in Delhi', or 'food in Kerala'. 🍛",
  "Great question! For the best answer, try mentioning a city name along with your question — like 'budget for Mumbai trip'. 💰",
  "I'm your Smart Travel Assistant! Ask me about India's top destinations, weather, food, hotels, or adventure activities. ✈️",
]

let fallbackIndex = 0

/**
 * Find the best matching QA entry using keyword scoring.
 * @param {string} userMessage
 * @param {Object|Array} qaData  - Firebase QA data (object keyed by id, or array)
 * @returns {string} Answer text
 */
export function getChatbotResponse(userMessage, qaData) {
  if (!userMessage || !qaData) return FALLBACK_RESPONSES[0]

  const message  = userMessage.toLowerCase().trim()
  const qaArray  = Array.isArray(qaData) ? qaData : Object.values(qaData)

  let bestMatch  = null
  let maxScore   = 0

  for (const qa of qaArray) {
    const keywords = Array.isArray(qa.keywords) ? qa.keywords : []
    let score = 0

    for (const kw of keywords) {
      const kwLower = kw.toLowerCase()
      if (message.includes(kwLower)) {
        // Longer keyword matches score higher (more specific)
        score += kwLower.split(' ').length
      }
    }

    if (score > maxScore) {
      maxScore  = score
      bestMatch = qa
    }
  }

  if (bestMatch && maxScore > 0) {
    return bestMatch.answer
  }

  // Rotate through fallback responses
  const resp = FALLBACK_RESPONSES[fallbackIndex % FALLBACK_RESPONSES.length]
  fallbackIndex++
  return resp
}

/**
 * Suggested quick-reply prompts shown in chatbot UI
 */
export const QUICK_REPLIES = [
  'Best time to visit Goa 🌊',
  'Things to do in Jaipur 🏰',
  'How to reach Manali 🏔️',
  'Street food in Mumbai 🌮',
  'Budget trip to Kerala 🌴',
  'Taj Mahal entry fee 🕌',
]
