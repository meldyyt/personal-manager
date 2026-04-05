import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";

export function NotesPanel() {
  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState("");

  const persist = useCallback(async (id, nextTitle, nextBody) => {
    if (!id) return;
    setSaveState("Сохранение…");
    try {
      await api(`/notes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title: nextTitle, body: nextBody }),
      });
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? { ...n, title: nextTitle, body: nextBody } : n))
      );
      setSaveState("Сохранено");
      setTimeout(() => setSaveState(""), 1500);
    } catch {
      setSaveState("Ошибка сохранения");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api("/notes");
        if (cancelled) return;
        setNotes(list);
        if (list.length) {
          const first = list[0];
          setActiveId(first._id);
          setTitle(first.title || "");
          setBody(first.body || "");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeId) return undefined;
    const id = activeId;
    const t = setTimeout(() => {
      persist(id, title, body);
    }, 800);
    return () => clearTimeout(t);
  }, [title, body, activeId, persist]);

  async function createNote() {
    const n = await api("/notes", { method: "POST", body: JSON.stringify({ title: "", body: "" }) });
    setNotes((prev) => [n, ...prev]);
    setActiveId(n._id);
    setTitle("");
    setBody("");
  }

  function selectNote(n) {
    setActiveId(n._id);
    setTitle(n.title || "");
    setBody(n.body || "");
  }

  async function deleteNote(id) {
    await api(`/notes/${id}`, { method: "DELETE" });
    setNotes((prev) => {
      const next = prev.filter((x) => x._id !== id);
      if (id === activeId) {
        const first = next[0];
        if (first) {
          setActiveId(first._id);
          setTitle(first.title || "");
          setBody(first.body || "");
        } else {
          setActiveId(null);
          setTitle("");
          setBody("");
        }
      }
      return next;
    });
  }

  if (loading) {
    return <p className="text-center text-sm text-slate-500 dark:text-slate-400">Загрузка…</p>;
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <aside className="flex w-full flex-col gap-2 lg:w-44 lg:shrink-0">
        <button
          type="button"
          onClick={createNote}
          className="rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
        >
          + Заметка
        </button>
        <ul className="max-h-[40vh] space-y-1 overflow-y-auto lg:max-h-[60vh]">
          {notes.map((n) => (
            <li key={n._id}>
              <button
                type="button"
                onClick={() => selectNote(n)}
                className={`w-full rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  n._id === activeId
                    ? "bg-slate-200 font-medium dark:bg-slate-800"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                {(n.title || "Без названия").slice(0, 36)}
                {(n.title || "").length > 36 ? "…" : ""}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-h-[320px] flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1c]">
        {!activeId ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Создайте заметку слева</p>
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400 dark:text-slate-500">{saveState}</span>
              <button
                type="button"
                onClick={() => deleteNote(activeId)}
                className="text-xs text-red-500 hover:underline"
              >
                Удалить
              </button>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Заголовок"
              className="mb-3 w-full border-b border-transparent bg-transparent text-lg font-semibold outline-none placeholder:text-slate-400 focus:border-slate-200 dark:text-white dark:focus:border-slate-700"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Текст…"
              rows={14}
              className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-slate-400 dark:text-slate-200"
            />
          </>
        )}
      </div>
    </div>
  );
}
