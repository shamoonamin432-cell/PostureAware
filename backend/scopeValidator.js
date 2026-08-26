
const SCOPE_KEYWORDS = [
  'posture',
  'ergonomics',
  'sitting',
  'habit',
  'back pain',
  'neck pain',
  'workplace',
  'physiotherapy',
  'smart chair',
  'chair',
  'exercise',
  'stretch',
  'correction',
  'monitoring',
  'habits',
  'posture aware',
  'alignment',
  'muscle',
  'spine',
  'lumbar',
  'shoulder',
  'desk setup',
  'desk',
  'standing desk',
  'posture tips',
  'posture exercise',
  'posture correction',
  'lower back',
  'upper back',
  'neck strain',
  'spinal',
  'cervical',
  'thoracic',
  'pelvis',
  'sitting posture',
  'standing posture',
  'posture improvement'
];

const OUT_OF_SCOPE_RESPONSE = "I am the PostureAware Assistant and can only provide guidance related to posture monitoring, ergonomics, sitting habits, and posture improvement.";

function isInScope(query) {
  if (!query || typeof query !== 'string') return false;
  
  const lowerQuery = query.toLowerCase();
  
  return SCOPE_KEYWORDS.some(keyword => lowerQuery.includes(keyword));
}

function validateAndLog(query) {
  if (isInScope(query)) {
    return { valid: true };
  }
  
  console.log(`[Blocked] Out-of-scope query: "${query}"`);
  
  return {
    valid: false,
    response: OUT_OF_SCOPE_RESPONSE
  };
}

module.exports = {
  isInScope,
  validateAndLog,
  OUT_OF_SCOPE_RESPONSE,
  SCOPE_KEYWORDS
};

