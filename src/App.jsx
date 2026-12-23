import { useState, useEffect } from "react";
import "./App.css";

const LISTS = { Work: "#d97706", Personal: "#2563eb", Errands: "#059669", "Reading list": "#7c3aed" };
const VIEWS = ["Today", "Upcoming", "All tasks", "Completed"];

const day = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
};

const task = (id, title, note, n, high, list) => ({ id, title, note, date: day(n), high, list, done: false });

const SAMPLE = [
  task(1, "Send November invoice to Meridian", "Include the extra two days.", -1, true, "Work"),
  task(2, "Review the auth flow pull request", "Check the token refresh logic.", 0, true, "Work"),
  task(3, "Renew car insurance", "", 0, true, "Personal"),
  task(4, "Groceries: oats, coffee, spinach, eggs", "", 0, false, "Errands"),
];

const empty = () => ({ title: "", note: "", date: day(), high: false, list: "Work" });

export default function App() {
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem("taskflow")) || SAMPLE);
  const [view, setView] = useState("Today");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    localStorage.setItem("taskflow", JSON.stringify(tasks));
  }, [tasks]);

  const inView = (t, v) => {
    if (v === "Completed") return t.done;
    if (t.done) return false;
    if (v === "Today") return t.date <= day();
    if (v === "Upcoming") return t.date > day();
    if (v === "All tasks") return true;
    return t.list === v;
  };

  const shown = tasks.filter(
    (t) => inView(t, view) && t.title.toLowerCase().includes(search.toLowerCase())
  );

  const groups =
    view === "Today"
      ? [["Overdue", shown.filter((t) => t.date < day())], ["Today", shown.filter((t) => t.date === day())]]
      : [["Tasks", shown]];

  const set = (key, value) => setForm({ ...form, [key]: value });

  const addTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks([...tasks, { ...form, id: Date.now(), done: false }]);
    setForm(empty());
    setOpen(false);
  };

  const toggle = (id) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const nav = (name) => (
    <button key={name} className={view === name ? "nav active" : "nav"} onClick={() => setView(name)}>
      <span>{LISTS[name] && <i style={{ background: LISTS[name] }} />}{name}</span>
      <small>{tasks.filter((t) => inView(t, name)).length}</small>
    </button>
  );

  return (
    <div className="app">
      <aside>
        <h2>✅ TaskFlow</h2>
        {VIEWS.map(nav)}
        <p>Lists</p>
        {Object.keys(LISTS).map(nav)}
      </aside>

      <main>
        <div className="top">
          <input placeholder="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="add" onClick={() => setOpen(!open)}>+ Add task</button>
        </div>

        <h1>{view}</h1>
        <p>
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · {shown.length} tasks
        </p>

        {open && (
          <form onSubmit={addTask}>
            <input placeholder="Task name" value={form.title} onChange={(e) => set("title", e.target.value)} />
            <input placeholder="Description" value={form.note} onChange={(e) => set("note", e.target.value)} />
            <input type="date" required value={form.date} onChange={(e) => set("date", e.target.value)} />
            <select value={form.list} onChange={(e) => set("list", e.target.value)}>
              {Object.keys(LISTS).map((l) => <option key={l}>{l}</option>)}
            </select>
            <label>
              <input type="checkbox" checked={form.high} onChange={(e) => set("high", e.target.checked)} /> High priority
            </label>
            <button className="add">Save</button>
          </form>
        )}

        {groups.map(([name, items]) =>
          items.length === 0 ? null : (
            <section key={name}>
              <h3 className={name === "Overdue" ? "red" : ""}>{name} {items.length}</h3>
              <ul>
                {items.map((t) => (
                  <li key={t.id}>
                    <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                    <div>
                      <strong className={t.done ? "done" : ""}>{t.title}</strong>
                      {t.note && <p>{t.note}</p>}
                      <small className={t.date < day() ? "red" : ""}>📅 {t.date === day() ? "Today" : t.date}</small>
                      {t.high && <small className="red">🚩 High</small>}
                      <small style={{ color: LISTS[t.list] }}>● {t.list}</small>
                    </div>
                    <button className="del" onClick={() => remove(t.id)}>✕</button>
                  </li>
                ))}
              </ul>
            </section>
          )
        )}
      </main>
    </div>
  );
}
