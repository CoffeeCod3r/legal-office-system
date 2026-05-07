import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, StatusBadge, Modal, FormField, Input, Select, Table, TR, TD } from "../components/ui";

function HearingModal({ h, onClose }) {
  const { data, addItem, updateItem, currentUser } = useApp();
  const [form, setForm] = useState(h ? { ...h } : {
    caseId: data.cases.filter(c => c.status === "Aktywna")[0]?.id || "",
    title: "", date: "", time: "10:00", court: "", room: "",
    assignedTo: currentUser.id, notes: "", reminder: true, status: "Planowane",
  });

  const save = () => {
    if (!form.title || !form.date) return;
    if (h) updateItem("hearings", h.id, form);
    else addItem("hearings", { ...form, id: "h" + Date.now() });
    onClose();
  };

  return (
    <Modal title={h ? "Edytuj termin" : "Nowy termin sądowy"} onClose={onClose} width={580}>
      <FormField label="Sprawa">
        <Select value={form.caseId} onChange={v => setForm(p => ({ ...p, caseId: v }))}>
          {data.cases.map(c => <option key={c.id} value={c.id}>{c.number} – {c.client}</option>)}
        </Select>
      </FormField>
      <FormField label="Tytuł *">
        <Input value={form.title} onChange={v => setForm(p => ({ ...p, title: v }))} placeholder="Np. Rozprawa I – Kowalczyk vs Malinowski" />
      </FormField>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <FormField label="Data *">
          <Input type="date" value={form.date} onChange={v => setForm(p => ({ ...p, date: v }))} />
        </FormField>
        <FormField label="Godzina">
          <Input type="time" value={form.time} onChange={v => setForm(p => ({ ...p, time: v }))} />
        </FormField>
        <FormField label="Sąd">
          <Input value={form.court} onChange={v => setForm(p => ({ ...p, court: v }))} />
        </FormField>
        <FormField label="Sala">
          <Input value={form.room} onChange={v => setForm(p => ({ ...p, room: v }))} />
        </FormField>
        <FormField label="Przypisany do">
          <Select value={form.assignedTo} onChange={v => setForm(p => ({ ...p, assignedTo: v }))}>
            {data.users.filter(u => ["Partner", "Adwokat", "Aplikant"].includes(u.role)).map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Status">
          <Select value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))}>
            {["Planowane", "Nadchodzące", "Zakończone", "Odroczone"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
      </div>
      <FormField label="Notatki">
        <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
          rows={3} style={{ width: "100%", fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }} />
      </FormField>
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer", marginBottom: "1rem" }}>
        <input type="checkbox" checked={form.reminder} onChange={e => setForm(p => ({ ...p, reminder: e.target.checked }))} />
        Włącz przypomnienie (7 dni przed)
      </label>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
        <Btn onClick={save} variant="gold" icon="check">Zapisz</Btn>
      </div>
    </Modal>
  );
}

function MiniCalendar({ year, month, hearings, onSelect }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const hearingDays = new Set(hearings
    .filter(h => { const d = new Date(h.date); return d.getFullYear() === year && d.getMonth() === month; })
    .map(h => new Date(h.date).getDate())
  );

  const today = new Date();
  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center" }}>
        {["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"].map(d => (
          <div key={d} style={{ fontSize: 11, color: "var(--color-text-secondary)", padding: "4px 0" }}>{d}</div>
        ))}
        {days.map((d, i) => (
          <div key={i} onClick={() => d && onSelect(d)} style={{
            aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, cursor: d ? "pointer" : "default",
            borderRadius: "50%",
            background: d && isToday(d) ? "#c9a84c" : "transparent",
            color: d && isToday(d) ? "#0f1923" : d ? "var(--color-text-primary)" : "transparent",
            position: "relative",
          }}>
            {d}
            {d && hearingDays.has(d) && (
              <span style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: isToday(d) ? "#0f1923" : "#c9a84c" }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Calendar() {
  const { data, deleteItem, currentUser } = useApp();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [filter, setFilter] = useState("all");

  const upcomingHearings = [...data.hearings]
    .filter(h => {
      if (filter !== "all" && h.status !== filter) return false;
      return true;
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];

  const canManage = ["Partner", "Adwokat"].includes(currentUser.role);

  const alertHearings = data.hearings.filter(h => {
    const d = new Date(h.date);
    const diff = Math.ceil((d - today) / 86400000);
    return diff >= 0 && diff <= 7 && h.status !== "Zakończone";
  });

  return (
    <div>
      <PageHeader title="Terminy sądowe" subtitle={`${data.hearings.filter(h => h.status === "Nadchodzące").length} nadchodzących`}
        action={canManage && <Btn onClick={() => setCreating(true)} variant="gold" icon="plus" size="sm">Nowy termin</Btn>}
      />

      {alertHearings.length > 0 && (
        <div style={{ background: "#faeeda", border: "0.5px solid #fac775", borderRadius: 8, padding: "10px 16px", marginBottom: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <i className="ti ti-bell" style={{ color: "#854f0b" }} aria-hidden="true" />
            <span style={{ fontSize: 14, fontWeight: 500, color: "#854f0b" }}>Nadchodzące terminy (w ciągu 7 dni)</span>
          </div>
          {alertHearings.map(h => {
            const d = new Date(h.date);
            const daysLeft = Math.ceil((d - today) / 86400000);
            return (
              <div key={h.id} style={{ fontSize: 13, color: "#633806", marginLeft: 26 }}>
                {h.title} – {d.toLocaleDateString("pl-PL")} ({daysLeft === 0 ? "dziś" : `za ${daysLeft} dni`})
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1rem" }}>
        {/* Mini calendar */}
        <Card>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 18 }}>
              <i className="ti ti-chevron-left" aria-hidden="true" />
            </button>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{monthNames[calMonth]} {calYear}</span>
            <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 18 }}>
              <i className="ti ti-chevron-right" aria-hidden="true" />
            </button>
          </div>
          <MiniCalendar year={calYear} month={calMonth} hearings={data.hearings} onSelect={() => {}} />
          <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>Legenda</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#c9a84c", display: "inline-block" }} />
              Termin sądowy
            </div>
          </div>
        </Card>

        {/* Hearings list */}
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: "1rem", flexWrap: "wrap" }}>
            {["all", "Nadchodzące", "Planowane", "Zakończone"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                background: filter === f ? "#0f1923" : "var(--color-background-secondary)",
                color: filter === f ? "#f0e8d8" : "var(--color-text-secondary)",
                border: "0.5px solid var(--color-border-secondary)",
              }}>{f === "all" ? "Wszystkie" : f}</button>
            ))}
          </div>
          <Card>
            <Table headers={["Data", "Godzina", "Tytuł", "Sąd / Sala", "Prawnik", "Powiadomienie", "Status", ""]}>
              {upcomingHearings.map(h => {
                const lawyer = data.users.find(u => u.id === h.assignedTo);
                const d = new Date(h.date);
                const daysLeft = Math.ceil((d - today) / 86400000);
                return (
                  <TR key={h.id}>
                    <TD>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{d.toLocaleDateString("pl-PL")}</div>
                      {daysLeft >= 0 && daysLeft <= 14 && h.status !== "Zakończone" && (
                        <div style={{ fontSize: 10, color: daysLeft <= 3 ? "#a32d2d" : "#ba7517" }}>
                          {daysLeft === 0 ? "DZIŚ" : `za ${daysLeft}d`}
                        </div>
                      )}
                    </TD>
                    <TD style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{h.time}</TD>
                    <TD>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{h.title}</div>
                      {h.notes && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2 }}>{h.notes.slice(0, 50)}{h.notes.length > 50 ? "…" : ""}</div>}
                    </TD>
                    <TD style={{ fontSize: 12 }}>
                      <div>{h.court}</div>
                      {h.room && <div style={{ color: "var(--color-text-secondary)" }}>Sala {h.room}</div>}
                    </TD>
                    <TD style={{ fontSize: 13 }}>{lawyer?.name}</TD>
                    <TD>
                      {h.reminder
                        ? <span style={{ color: "#1d9e75", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><i className="ti ti-bell" aria-hidden="true" />Tak</span>
                        : <span style={{ color: "var(--color-text-secondary)", fontSize: 12 }}>Nie</span>}
                    </TD>
                    <TD><StatusBadge status={h.status} /></TD>
                    <TD>
                      {canManage && (
                        <div style={{ display: "flex", gap: 4 }}>
                          <Btn onClick={() => setEditing(h)} variant="ghost" size="sm" icon="edit" />
                          <Btn onClick={() => deleteItem("hearings", h.id)} variant="ghost" size="sm" icon="trash" />
                        </div>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </Table>
          </Card>
        </div>
      </div>

      {creating && <HearingModal onClose={() => setCreating(false)} />}
      {editing && <HearingModal h={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
