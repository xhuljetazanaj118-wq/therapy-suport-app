export function generateId() {
  return crypto.randomUUID();
}

export function formatDate(date, lang = "sq") {
  return new Date(date).toLocaleDateString(lang === "en" ? "en-US" : "sq-AL", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date, lang = "sq") {
  return new Date(date).toLocaleString(lang === "en" ? "en-US" : "sq-AL", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getWeekDates() {
  const dates = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

export function calculateStreak(completions) {
  if (!completions.length) return 0;
  const sorted = [...completions].sort().reverse();
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (sorted[0] !== today && sorted[0] !== yesterdayStr) return 0;

  let streak = 0;
  let checkDate = new Date(sorted[0] === today ? today : yesterdayStr);

  for (const dateStr of sorted) {
    const expected = checkDate.toISOString().split("T")[0];
    if (dateStr === expected) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
