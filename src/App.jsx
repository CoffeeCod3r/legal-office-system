import { useState, useEffect, useCallback } from "react";
import { Dashboard } from "./modules/Dashboard";
import { Cases } from "./modules/Cases";
import { Documents } from "./modules/Documents";
import { Invoices } from "./modules/Invoices";
import { Finance } from "./modules/Finance";
import { Calendar } from "./modules/Calendar";
import { Chat } from "./modules/Chat";
import { Users } from "./modules/Users";
import { AppContext } from "./context/AppContext";
import { initialData } from "./data/initialData";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
  { id: "cases", label: "Sprawy", icon: "folder-open" },
  { id: "documents", label: "Dokumenty", icon: "files" },
  { id: "invoices", label: "Faktury", icon: "receipt" },
  { id: "finance", label: "Finanse", icon: "chart-bar" },
  { id: "calendar", label: "Terminy", icon: "calendar" },
  { id: "chat", label: "Czat", icon: "message-circle" },
  { id: "users", label: "Użytkownicy", icon: "users" },
];

const ROLES = ["Partner", "Adwokat", "Aplikant", "Sekretariat"];

function loadStorage() {
  try {
    const raw = localStorage.getItem("lexoffice_data");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export default function App() {
  const [data, setData] = useState(() => loadStorage() || initialData);
  const [module, setModule] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState(initialData.users[0]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    localStorage.setItem("lexoffice_data", JSON.stringify(data));
  }, [data]);

  const updateData = useCallback((key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  }, []);

  const addItem = useCallback((key, item) => {
    setData(prev => ({ ...prev, [key]: [...prev[key], item] }));
  }, []);

  const updateItem = useCallback((key, id, updates) => {
    setData(prev => ({
      ...prev,
      [key]: prev[key].map(i => i.id === id ? { ...i, ...updates } : i)
    }));
  }, []);

  const deleteItem = useCallback((key, id) => {
    setData(prev => ({ ...prev, [key]: prev[key].filter(i => i.id !== id) }));
  }, []);

  const ctx = { data, updateData, addItem, updateItem, deleteItem, currentUser };

  const modules = { dashboard: Dashboard, cases: Cases, documents: Documents, invoices: Invoices, finance: Finance, calendar: Calendar, chat: Chat, users: Users };
  const ActiveModule = modules[module];

  const unreadMessages = data.messages.filter(m => !m.read && m.toId === currentUser.id).length;

  return (
    <AppContext.Provider value={ctx}>
      <div style={{ display: "flex", height: "100vh", background: "var(--color-background-tertiary)", fontFamily: "'Crimson Pro', Georgia, serif", overflow: "hidden" }}>
        <link href="https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

        {/* Sidebar */}
        <aside style={{
          width: sidebarOpen ? 240 : 64,
          background: "#0f1923",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s ease",
          overflow: "hidden",
          flexShrink: 0,
          position: "relative",
          zIndex: 10,
        }}>
          {/* Logo */}
          <div style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "0.5px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, background: "#c9a84c", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ color: "#0f1923", fontWeight: 600, fontSize: 14 }}>L</span>
            </div>
            {sidebarOpen && (
              <div>
                <div style={{ color: "#f0e8d8", fontSize: 15, fontWeight: 500, whiteSpace: "nowrap", letterSpacing: 0.3 }}>LexOffice</div>
                <div style={{ color: "#8a9ab0", fontSize: 11, whiteSpace: "nowrap" }}>Kancelaria Prawna</div>
              </div>
            )}
          </div>

          {/* Nav items */}
          <nav style={{ flex: 1, padding: "0.75rem 0", overflowY: "auto" }}>
            {NAV.map(item => {
              const active = module === item.id;
              const badge = item.id === "chat" && unreadMessages > 0 ? unreadMessages : null;
              return (
                <button key={item.id} onClick={() => setModule(item.id)} style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: sidebarOpen ? "10px 1.25rem" : "10px 0", justifyContent: sidebarOpen ? "flex-start" : "center",
                  background: active ? "rgba(201,168,76,0.12)" : "transparent",
                  border: "none", borderLeft: active ? "2px solid #c9a84c" : "2px solid transparent",
                  color: active ? "#c9a84c" : "#8a9ab0", cursor: "pointer",
                  transition: "all 0.15s", fontSize: 13, letterSpacing: 0.2,
                  position: "relative",
                }}>
                  <i className={`ti ti-${item.icon}`} style={{ fontSize: 18, flexShrink: 0 }} aria-hidden="true" />
                  {sidebarOpen && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
                  {badge && (
                    <span style={{ marginLeft: "auto", background: "#c9a84c", color: "#0f1923", borderRadius: 10, fontSize: 10, fontWeight: 600, padding: "1px 6px", minWidth: 18, textAlign: "center" }}>
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Current user */}
          <div style={{ padding: "1rem 1.25rem", borderTop: "0.5px solid rgba(255,255,255,0.08)" }}>
            {sidebarOpen ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#c9a84c22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#c9a84c", fontWeight: 500, flexShrink: 0 }}>
                  {currentUser.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ color: "#f0e8d8", fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{currentUser.name}</div>
                  <div style={{ color: "#8a9ab0", fontSize: 11 }}>{currentUser.role}</div>
                </div>
              </div>
            ) : (
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#c9a84c22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#c9a84c", fontWeight: 500, margin: "0 auto" }}>
                {currentUser.name.split(" ").map(n => n[0]).join("").slice(0,2)}
              </div>
            )}
          </div>

          {/* Toggle */}
          <button onClick={() => setSidebarOpen(v => !v)} style={{
            position: "absolute", top: "50%", right: -12, transform: "translateY(-50%)",
            width: 24, height: 24, borderRadius: "50%", background: "#1d2d3e", border: "0.5px solid rgba(255,255,255,0.1)",
            color: "#8a9ab0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
          }}>
            <i className={`ti ti-chevron-${sidebarOpen ? "left" : "right"}`} aria-hidden="true" />
          </button>
        </aside>

        {/* Main */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Topbar */}
          <header style={{
            height: 56, background: "var(--color-background-primary)",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            display: "flex", alignItems: "center", padding: "0 1.5rem", gap: 16, flexShrink: 0,
          }}>
            <div>
              <span style={{ color: "var(--color-text-secondary)", fontSize: 12 }}>Zalogowany jako:</span>
              <select value={currentUser.id} onChange={e => setCurrentUser(data.users.find(u => u.id === e.target.value))}
                style={{ marginLeft: 8, fontSize: 13, border: "0.5px solid var(--color-border-secondary)", borderRadius: 6, padding: "2px 6px", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
                {data.users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
                {new Date().toLocaleDateString("pl-PL", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>
          </header>

          {/* Content */}
          <main style={{ flex: 1, overflow: "auto", padding: "1.5rem" }}>
            <ActiveModule />
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
}
