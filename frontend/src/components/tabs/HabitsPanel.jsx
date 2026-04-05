import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";

export function HabitsPanel() {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const list = await api("/habits");
    setHabits(list);
  }, []);

  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        await load();
      } finally {
        if (ok) setLoading(false);
      }
    })();
    return () => {
      ok = false;
    };
  }, [load]);

  async function addHabit(e) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    const created = await api("/habits", { method: "POST", body: JSON.stringify({ name: n }) });
    setHabits((prev) => [created, ...prev]);
    setName("");
  }

  async function doneToday(id) {
    const updated = await api(`/habits/${id}/done-today`, { method: "POST", body: JSON.stringify({}) });
    setHabits((prev) => prev.map((h) => (h._id === updated._id ? updated : h)));
  }

  async function removeHabit(id) {
    await api(`/habits/${id}`, { method: "DELETE" });
    setHabits((prev) => prev.filter((h) => h._id !== id));
  }

  if (loading) {
    return <p className="text-center text-sm text-slate-500 dark:text-slate-400">Загрузка…</p>;
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addHabit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Новая привычка…"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#1a1a1c] dark:text-white"
        />
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          Добавить
        </button>
      </form>

      <ul className="space-y-4">
        {habits.length === 0 && (
          <li className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Добавьте первую привычку
          </li>
        )}
        {habits.map((h) => {
          const streak = h.streak ?? 0;
          const pct = Math.min(100, streak * 10);
          return (
            <li
              key={h._id}
              className="animate-fade-in rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-slate-900 dark:text-white">{h.name}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span aria-hidden>🔥</span>
                      Серия: <strong>{streak}</strong> дн.
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span>
                      Всего: <strong>{h.totalDone ?? 0}</strong>
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => doneToday(h._id)}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                  >
                    Сегодня сделано
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHabit(h._id)}
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:border-red-900 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
