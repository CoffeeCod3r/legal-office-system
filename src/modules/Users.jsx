import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, Modal, FormField, Input, Select, Table, TR, TD } from "../components/ui";

const ROLE_PERMS = {
  Partner: ["Pełny dostęp do systemu", "Zarządzanie sprawami i dokumentami", "Wystawianie i zatwierdzanie faktur", "Dostęp do finansów i raportów", "Zarządzanie użytkownikami", "Eksport MT940", "Podgląd wszystkich spraw"],
  Adwokat: ["Zarządzanie przypisanymi sprawami", "Przesyłanie i przeglądanie dokumentów", "Dodawanie wpisów godzinowych", "Zarządzanie terminami sądowymi", "Dostęp do czatu", "Przypisywanie zadań"],
  Aplikant: ["Przeglądanie przypisanych spraw", "Przesyłanie dokumentów (wymaga akceptacji)", "Dodawanie wpisów godzinowych", "Przeglądanie terminów sądowych", "Dostęp do czatu"],
  Sekretariat: ["Zarządzanie dokumentami", "Wystawianie faktur (wymaga akceptacji)", "Zarządzanie terminami", "Dostęp do czatu", "Przeglądanie kalendarza"],
};

const ROLE_COLORS = { Partner: "#c9a84c", Adwokat: "#4c8bc9", Aplikant: "#4cc98a", Sekretariat: "#c94c8b" };

function UserModal({ user, onClose }) {
  const { addItem, updateItem } = useApp();
  const [form, setForm] = useState(user ? { ...user } : {
    name: "", role: "Aplikant", email: "", color: "#4c8bc9", active: true,
  });

  const save = () => {
    if (!form.name || !form.email) return;
    if (user) updateItem("users", user.id, form);
    else addItem("users", { ...form, id: "u" + Date.now() });
    onClose();
  };

  return (
    <Modal title={user ? "Edytuj użytkownika" : "Nowy użytkownik"} onClose={onClose}>
      <FormField label="Imię i nazwisko *">
        <Input value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} placeholder="Np. Jan Kowalski" />
      </FormField>
      <FormField label="Email *">
        <Input type="email" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="jan.kowalski@kancelaria.pl" />
      </FormField>
      <FormField label="Rola">
        <Select value={form.role} onChange={v => setForm(p => ({ ...p, role: v, color: ROLE_COLORS[v] }))}>
          {Object.keys(ROLE_COLORS).map(r => <option key={r}>{r}</option>)}
        </Select>
      </FormField>
      <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "1rem", marginBottom: "1rem" }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Uprawnienia roli: {form.role}</div>
        {ROLE_PERMS[form.role]?.map(p => (
          <div key={p} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, padding: "3px 0", color: "var(--color-text-secondary)" }}>
            <i className="ti ti-check" style={{ color: "#1d9e75", fontSize: 14 }} aria-hidden="true" />{p}
          </div>
        ))}
      </div>
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer", marginBottom: "1rem" }}>
        <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} />
        Konto aktywne
      </label>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
        <Btn onClick={save} variant="gold" icon="check">Zapisz</Btn>
      </div>
    </Modal>
  );
}

export function Users() {
  const { data, deleteItem, currentUser } = useApp();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [roleFilter, setRoleFilter] = useState("all");

  const isPartner = currentUser.role === "Partner";

  const users = roleFilter === "all" ? data.users : data.users.filter(u => u.role === roleFilter);

  return (
    <div>
      <PageHeader title="Użytkownicy i uprawnienia" subtitle="Zarządzanie dostępem do systemu"
        action={isPartner && <Btn onClick={() => setCreating(true)} variant="gold" icon="user-plus" size="sm">Dodaj użytkownika</Btn>}
      />

      {/* Role overview */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {Object.entries(ROLE_COLORS).map(([role, color]) => {
          const count = data.users.filter(u => u.role === role).length;
          return (
            <Card key={role} style={{ borderLeft: `3px solid ${color}`, paddingLeft: "1rem" }}>
              <div style={{ fontSize: 22, fontWeight: 500 }}>{count}</div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{role}</div>
              <div style={{ marginTop: 8 }}>
                {ROLE_PERMS[role].slice(0, 2).map(p => (
                  <div key={p} style={{ fontSize: 11, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>· {p}</div>
                ))}
                <div style={{ fontSize: 11, color, marginTop: 4 }}>+{ROLE_PERMS[role].length - 2} więcej</div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["all", ...Object.keys(ROLE_COLORS)].map(f => (
            <button key={f} onClick={() => setRoleFilter(f)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
              background: roleFilter === f ? "#0f1923" : "var(--color-background-secondary)",
              color: roleFilter === f ? "#f0e8d8" : "var(--color-text-secondary)",
              border: "0.5px solid var(--color-border-secondary)",
            }}>{f === "all" ? "Wszyscy" : f}</button>
          ))}
        </div>
      </Card>

      <Card>
        <Table headers={["Użytkownik", "Rola", "Email", "Aktywne sprawy", "Zadania", "Status", ""]}>
          {users.map(u => {
            const activeCases = data.cases.filter(c => c.assignedTo === u.id && c.status === "Aktywna").length;
            const tasks = data.tasks.filter(t => t.assignedTo === u.id && t.status !== "Zakończone").length;
            return (
              <TR key={u.id}>
                <TD>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: u.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: u.color, fontWeight: 500, flexShrink: 0 }}>
                      {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                      {u.id === currentUser.id && <div style={{ fontSize: 11, color: "#c9a84c" }}>← aktualny użytkownik</div>}
                    </div>
                  </div>
                </TD>
                <TD>
                  <span style={{ fontSize: 13, fontWeight: 500, color: ROLE_COLORS[u.role] }}>{u.role}</span>
                </TD>
                <TD style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{u.email}</TD>
                <TD style={{ textAlign: "center" }}>{activeCases}</TD>
                <TD style={{ textAlign: "center" }}>{tasks}</TD>
                <TD>
                  <Badge label={u.active ? "Aktywny" : "Nieaktywny"} color={u.active ? "green" : "gray"} />
                </TD>
                <TD>
                  {isPartner && u.id !== currentUser.id && (
                    <div style={{ display: "flex", gap: 4 }}>
                      <Btn onClick={() => setEditing(u)} variant="ghost" size="sm" icon="edit" />
                      <Btn onClick={() => deleteItem("users", u.id)} variant="ghost" size="sm" icon="trash" />
                    </div>
                  )}
                </TD>
              </TR>
            );
          })}
        </Table>
      </Card>

      {/* Role permissions matrix */}
      <Card style={{ marginTop: "1.5rem" }}>
        <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500 }}>Macierz uprawnień</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500, borderBottom: "0.5px solid var(--color-border-tertiary)" }}>Uprawnienie</th>
                {Object.keys(ROLE_COLORS).map(r => (
                  <th key={r} style={{ padding: "8px 12px", fontSize: 12, color: ROLE_COLORS[r], fontWeight: 500, borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "center" }}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Zarządzanie sprawami", [true, true, false, false]],
                ["Wystawianie faktur", [true, false, false, true]],
                ["Zatwierdzanie faktur", [true, false, false, false]],
                ["Dostęp do finansów", [true, false, false, false]],
                ["Eksport MT940", [true, false, false, false]],
                ["Przesyłanie dokumentów", [true, true, true, true]],
                ["Zatwierdzanie dokumentów", [true, true, false, false]],
                ["Zarządzanie użytkownikami", [true, false, false, false]],
                ["Terminy sądowe", [true, true, true, true]],
                ["Czat wewnętrzny", [true, true, true, true]],
                ["Przypisywanie zadań", [true, true, false, false]],
              ].map(([perm, roles]) => (
                <tr key={perm} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <td style={{ padding: "8px 12px", color: "var(--color-text-primary)" }}>{perm}</td>
                  {roles.map((has, i) => (
                    <td key={i} style={{ padding: "8px 12px", textAlign: "center" }}>
                      {has
                        ? <i className="ti ti-check" style={{ color: "#1d9e75", fontSize: 16 }} aria-hidden="true" />
                        : <i className="ti ti-minus" style={{ color: "var(--color-border-secondary)", fontSize: 16 }} aria-hidden="true" />
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {creating && <UserModal onClose={() => setCreating(false)} />}
      {editing && <UserModal user={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
