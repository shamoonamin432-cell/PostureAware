
const fallbackResponses = [
  "Here are some quick posture tips: sit up straight, keep shoulders relaxed, take 1-minute breaks every 30 minutes, and stretch your neck gently.",
  "Try these simple tips: align your ears over your shoulders, keep your feet flat on the floor, and adjust your chair height so your elbows are at 90 degrees.",
  "Remember to take micro-breaks every 20-30 minutes! Stand up, stretch your arms overhead, and roll your shoulders back a few times.",
  "For better sitting posture: make sure your lower back is supported, your screen is at eye level, and you're not slouching forward.",
  "Quick stretch for neck pain: gently tilt your head to the left, hold 10 seconds, then right. Repeat 3 times on each side.",
  "Great posture habits: keep your spine neutral, avoid crossing legs for too long, and use a lumbar pillow if needed.",
  "Try this back stretch: clasp your hands behind your back, straighten your arms, and gently lift them away from your body while squeezing your shoulder blades together."
];

function getRandomFallback() {
  const index = Math.floor(Math.random() * fallbackResponses.length);
  return fallbackResponses[index];
}

module.exports = {
  fallbackResponses,
  getRandomFallback
};

