import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";

const FILTERS = [
  { id: "all", label: "Все" },
  { id: "active", label: "Активные" },
  { id: "done", label: "Выполненные" },
];

export function TasksPanel() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const list = await api("/tasks");
    setTasks(list);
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

  async function addTask(e) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    const created = await api("/tasks", { method: "POST", body: JSON.stringify({ title: t }) });
    setTasks((prev) => [created, ...prev]);
    setTitle("");
  }

  async function toggleDone(task) {
    const updated = await api(`/tasks/${task._id}`, {
      method: "PATCH",
      body: JSON.stringify({ done: !task.done }),
    });
    setTasks((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
  }

  async function removeTask(id) {
    await api(`/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((x) => x._id !== id));
  }

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  if (loading) {
    return <p className="text-center text-sm text-slate-500 dark:text-slate-400">Загрузка…</p>;
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addTask} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая задача…"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#1a1a1c] dark:text-white"
        />
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          Добавить
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === f.id
                ? "bg-blue-600 text-white dark:bg-blue-500"
                : "bg-slate-200/80 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Нет задач в этом фильтре
          </li>
        )}
        {filtered.map((task) => (
          <li
            key={task._id}
            className="group flex animate-fade-in items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:shadow-card dark:border-slate-800 dark:bg-[#1a1a1c] dark:hover:shadow-card-dark"
          >
            <button
              type="button"
              onClick={() => toggleDone(task)}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm transition ${
                task.done
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-300 text-transparent hover:border-blue-400 dark:border-slate-600"
              }`}
              aria-label={task.done ? "Отметить невыполненной" : "Выполнено"}
            >
              ✓
            </button>
            <span
              className={`flex-1 text-sm ${
                task.done ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100"
              }`}
            >
              {task.title}
            </span>
            <button
              type="button"
              onClick={() => removeTask(task._id)}
              className="rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
