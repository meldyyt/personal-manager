/** @param {string[]} completions YYYY-MM-DD */
export function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Streak: consecutive calendar days ending at today or yesterday (grace if today not yet done). */
export function computeStreak(completions) {
  const set = new Set(completions.map((x) => x.slice(0, 10)));
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let cursor = new Date(today);
  if (!set.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function totalCompletions(completions) {
  return completions.length;
}
