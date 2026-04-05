import { useState } from "react";
import { Header } from "../components/Header.jsx";
import { TasksPanel } from "../components/tabs/TasksPanel.jsx";
import { HabitsPanel } from "../components/tabs/HabitsPanel.jsx";
import { NotesPanel } from "../components/tabs/NotesPanel.jsx";
import { FinancePanel } from "../components/tabs/FinancePanel.jsx";

export function Dashboard() {
  const [tab, setTab] = useState("tasks");

  return (
    <div className="min-h-screen pb-12">
      <Header activeTab={tab} onTabChange={setTab} />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 animate-fade-in">
        {tab === "tasks" && <TasksPanel />}
        {tab === "habits" && <HabitsPanel />}
        {tab === "notes" && <NotesPanel />}
        {tab === "finance" && <FinancePanel />}
      </main>
    </div>
  );
}
