export const MOOD_LEVELS = [
  { id: "veryBad", emoji: "😢", defaultIntensity: 2 },
  { id: "bad", emoji: "😕", defaultIntensity: 4 },
  { id: "neutral", emoji: "😐", defaultIntensity: 5 },
  { id: "good", emoji: "🙂", defaultIntensity: 7 },
  { id: "excellent", emoji: "😄", defaultIntensity: 9 },
];

export const CHECKIN_TAGS = [
  { id: "happy", value: "lumtur" },
  { id: "calm", value: "qete" },
  { id: "anxious", value: "shqetesuar" },
  { id: "tired", value: "lodhur" },
  { id: "stressed", value: "stresuar" },
  { id: "sad", value: "trishtuar" },
  { id: "hopeful", value: "shprese" },
  { id: "motivated", value: "energjik" },
  { id: "angry", value: "stresuar" },
  { id: "excited", value: "energjik" },
];

export const TOTAL_CHECKIN_STEPS = 7;

export function hasMoodToday(moods) {
  const today = new Date().toISOString().split("T")[0];
  return moods.some((m) => m.date === today);
}
