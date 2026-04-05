import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../api/client.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function formatMoney(n) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(
    n || 0
  );
}

export function FinancePanel() {
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("expense");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [list, s] = await Promise.all([api("/finance"), api("/finance/stats")]);
    setEntries(list);
    setStats(s);
  }, []);

  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        await refresh();
      } finally {
        if (ok) setLoading(false);
      }
    })();
    return () => {
      ok = false;
    };
  }, [refresh]);

  async function addEntry(e) {
    e.preventDefault();
    const a = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(a) || a <= 0) return;
    await api("/finance", {
      method: "POST",
      body: JSON.stringify({ amount: a, description, type }),
    });
    setAmount("");
    setDescription("");
    await refresh();
  }

  async function removeEntry(id) {
    await api(`/finance/${id}`, { method: "DELETE" });
    await refresh();
  }

  const chartData = useMemo(() => {
    if (!stats) return null;
    return {
      labels: ["День", "Неделя", "Месяц"],
      datasets: [
        {
          label: "Доход",
          data: [stats.day.income, stats.week.income, stats.month.income],
          backgroundColor: "rgba(16, 185, 129, 0.7)",
          borderRadius: 8,
        },
        {
          label: "Расход",
          data: [stats.day.expense, stats.week.expense, stats.month.expense],
          backgroundColor: "rgba(239, 68, 68, 0.7)",
          borderRadius: 8,
        },
      ],
    };
  }, [stats]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        title: { display: true, text: "Доход и расход по периодам" },
      },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true },
      },
    }),
    []
  );

  if (loading || !stats) {
    return <p className="text-center text-sm text-slate-500 dark:text-slate-400">Загрузка…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Баланс</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
            {formatMoney(stats.total.balance)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Всего доход</p>
          <p className="mt-1 text-xl font-semibold text-emerald-600 dark:text-emerald-400">
            {formatMoney(stats.total.income)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Всего расход</p>
          <p className="mt-1 text-xl font-semibold text-red-600 dark:text-red-400">
            {formatMoney(stats.total.expense)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
          <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-white">За период</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Сегодня</span>
              <span>
                {formatMoney(stats.day.balance)}{" "}
                <span className="text-slate-400">
                  ({formatMoney(stats.day.income)} / −{formatMoney(stats.day.expense)})
                </span>
              </span>
            </li>
            <li className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>7 дней</span>
              <span>
                {formatMoney(stats.week.balance)}{" "}
                <span className="text-slate-400">
                  ({formatMoney(stats.week.income)} / −{formatMoney(stats.week.expense)})
                </span>
              </span>
            </li>
            <li className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Месяц</span>
              <span>
                {formatMoney(stats.month.balance)}{" "}
                <span className="text-slate-400">
                  ({formatMoney(stats.month.income)} / −{formatMoney(stats.month.expense)})
                </span>
              </span>
            </li>
          </ul>
        </div>

        <div className="h-64 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
          {chartData && <Bar data={chartData} options={chartOptions} />}
        </div>
      </div>

      <form
        onSubmit={addEntry}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]"
      >
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-white">Новая операция</h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Сумма"
            className="min-w-[120px] flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
            required
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание"
            className="min-w-[160px] flex-[2] rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
          >
            <option value="income">Доход</option>
            <option value="expense">Расход</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
          >
            Добавить
          </button>
        </div>
      </form>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-white">Операции</h3>
        <ul className="space-y-2">
          {entries.length === 0 && (
            <li className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
              Пока нет записей
            </li>
          )}
          {entries.map((row) => (
            <li
              key={row._id}
              className="flex animate-fade-in items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-[#1a1a1c]"
            >
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                  row.type === "income"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                }`}
              >
                {row.type === "income" ? "+" : "−"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900 dark:text-white">{formatMoney(row.amount)}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {row.description || "—"} · {new Date(row.occurredAt).toLocaleString("ru-RU")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeEntry(row._id)}
                className="shrink-0 text-xs text-slate-400 hover:text-red-500"
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
