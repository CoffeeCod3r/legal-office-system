import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, PriorityBadge, StatusBadge, Modal, FormField, Input, Select, TR, TD, Table } from "../components/ui";

function TaskModal({ task, onClose }) {
  const { data, addItem, updateItem, currentUser } = useApp();
  const [form, setForm] = useState(task ? { ...task } : {
    title: "", caseId: data.cases[0]?.id || "",
    assignedTo: data.users[0]?.id || "",
    createdBy: currentUser.id,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    status: "Do zrobienia", priority: "Średni",
  });

  const save = () => {
    if (!form.title) return;
    if (task) updateItem("tasks", task.id, form);
    else addItem("tasks", { ...form, id: "t" + Date.now() });
    onClose();
  };

  return (
    <Modal title={task ? "Edytuj zadanie" : "Nowe zadanie"} onClose={onClose}>
      <FormField label="Tytuł zadania *">
        <Input value={form.title} onChange={v => setForm(p => ({ ...p, title: v }))} placeholder="Np. Przygotować pismo procesowe" />
      </FormField>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <FormField label="Sprawa">
          <Select value={form.caseId} onChange={v => setForm(p => ({ ...p, caseId: v }))}>
            {data.cases.map(c => <option key={c.id} value={c.id}>{c.number}</option>)}
          </Select>
        </FormField>
        <FormField label="Przypisz do">
          <Select value={form.assignedTo} onChange={v => setForm(p => ({ ...p, assignedTo: v }))}>
            {data.users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </FormField>
        <FormField label="Termin">
          <Input type="date" value={form.dueDate} onChange={v => setForm(p => ({ ...p, dueDate: v }))} />
        </FormField>
        <FormField label="Priorytet">
          <Select value={form.priority} onChange={v => setForm(p => ({ ...p, priority: v }))}>
            {["Wysoki", "Średni", "Niski"].map(p => <option key={p}>{p}</option>)}
          </Select>
        </FormField>
        <FormField label="Status">
          <Select value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))}>
            {["Do zrobienia", "W trakcie", "Zakończone"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
        <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
        <Btn onClick={save} variant="gold" icon="check">Zapisz</Btn>
      </div>
    </Modal>
  );
}

export function Chat() {
  const { data, addItem, updateItem, currentUser } = useApp();
  const [channel, setChannel] = useState("general");
  const [tab, setTab] = useState("chat");
  const [newMsg, setNewMsg] = useState("");
  const [taskModal, setTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const messages = data.messages.filter(m =>
    channel === "general" ? m.group : (!m.group && (m.fromId === currentUser.id || m.toId === currentUser.id))
  );

  const send = () => {
    if (!newMsg.trim()) return;
    addItem("messages", {
      id: "m" + Date.now(),
      fromId: currentUser.id,
      toId: channel === "general" ? null : channel,
      group: channel === "general",
      content: newMsg.trim(),
      timestamp: new Date().toISOString(),
      read: false,
      channel: channel === "general" ? "general" : "direct",
    });
    setNewMsg("");
    data.messages.filter(m => m.toId === currentUser.id && !m.read).forEach(m =>
      updateItem("messages", m.id, { read: true })
    );
  };

  const otherUsers = data.users.filter(u => u.id !== currentUser.id);

  return (
    <div>
      <PageHeader title="Komunikacja" subtitle="Czat wewnętrzny i zadania zespołu" />

      <div style={{ display: "flex", gap: 0, borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: "1.5rem" }}>
        {[["chat", "Czat"], ["tasks", "Zadania"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            padding: "10px 20px", fontSize: 14, background: "none", border: "none", cursor: "pointer",
            borderBottom: tab === k ? "2px solid #c9a84c" : "2px solid transparent",
            color: tab === k ? "var(--color-text-primary)" : "var(--color-text-secondary)", fontFamily: "inherit",
          }}>{l}</button>
        ))}
      </div>

      {tab === "chat" && (
        <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "1rem", height: "calc(100vh - 260px)" }}>
          {/* Sidebar */}
          <Card style={{ padding: "0.75rem", display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)", padding: "4px 8px", fontWeight: 500 }}>Kanały</div>
            <button onClick={() => setChannel("general")} style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 6,
              background: channel === "general" ? "var(--color-background-secondary)" : "transparent",
              border: "none", cursor: "pointer", width: "100%", textAlign: "left", fontSize: 13, color: "var(--color-text-primary)",
            }}>
              <i className="ti ti-hash" style={{ fontSize: 16, color: "var(--color-text-secondary)" }} aria-hidden="true" />
              <span>general</span>
            </button>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)", padding: "8px 8px 4px", fontWeight: 500 }}>Bezpośrednie</div>
            {otherUsers.map(u => {
              const unread = data.messages.filter(m => m.fromId === u.id && m.toId === currentUser.id && !m.read).length;
              return (
                <button key={u.id} onClick={() => setChannel(u.id)} style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 6,
                  background: channel === u.id ? "var(--color-background-secondary)" : "transparent",
                  border: "none", cursor: "pointer", width: "100%", textAlign: "left", fontSize: 13, color: "var(--color-text-primary)",
                }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: u.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: u.color, fontWeight: 500, flexShrink: 0 }}>
                    {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name.split(" ")[0]}</span>
                  {unread > 0 && <span style={{ background: "#c9a84c", color: "#0f1923", borderRadius: 10, fontSize: 10, fontWeight: 600, padding: "1px 5px" }}>{unread}</span>}
                </button>
              );
            })}
          </Card>

          {/* Chat area */}
          <Card style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "10px 16px", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 14, fontWeight: 500 }}>
              {channel === "general" ? "#general" : data.users.find(u => u.id === channel)?.name}
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "1rem", display: "flex", flexDirection: "column", gap: 8 }}>
              {messages.map(m => {
                const sender = data.users.find(u => u.id === m.fromId);
                const isMe = m.fromId === currentUser.id;
                return (
                  <div key={m.id} style={{ display: "flex", gap: 10, flexDirection: isMe ? "row-reverse" : "row" }}>
                    {!isMe && (
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: (sender?.color || "#888") + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: sender?.color || "#888", fontWeight: 500, flexShrink: 0 }}>
                        {sender?.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                    )}
                    <div style={{ maxWidth: "70%" }}>
                      {!isMe && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 2 }}>{sender?.name}</div>}
                      <div style={{
                        padding: "8px 12px", borderRadius: 10,
                        background: isMe ? "#0f1923" : "var(--color-background-secondary)",
                        color: isMe ? "#f0e8d8" : "var(--color-text-primary)",
                        fontSize: 14, lineHeight: 1.5,
                      }}>
                        {m.content}
                      </div>
                      <div style={{ fontSize: 10, color: "var(--color-text-secondary)", marginTop: 2, textAlign: isMe ? "right" : "left" }}>
                        {new Date(m.timestamp).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: "10px 16px", borderTop: "0.5px solid var(--color-border-tertiary)", display: "flex", gap: 8 }}>
              <input value={newMsg} onChange={e => setNewMsg(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                placeholder="Napisz wiadomość… (Enter, aby wysłać)"
                style={{ flex: 1, fontSize: 14, padding: "8px 12px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }} />
              <Btn onClick={send} variant="gold" icon="send" />
            </div>
          </Card>
        </div>
      )}

      {tab === "tasks" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
            <Btn onClick={() => setTaskModal(true)} variant="gold" icon="plus" size="sm">Nowe zadanie</Btn>
          </div>
          <Card>
            <Table headers={["Zadanie", "Sprawa", "Przypisano do", "Termin", "Priorytet", "Status", ""]}>
              {data.tasks.map(t => {
                const assignee = data.users.find(u => u.id === t.assignedTo);
                const c = data.cases.find(ca => ca.id === t.caseId);
                const due = new Date(t.dueDate);
                const overdue = due < new Date() && t.status !== "Zakończone";
                return (
                  <TR key={t.id}>
                    <TD style={{ fontWeight: 500, fontSize: 13 }}>{t.title}</TD>
                    <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c?.number}</TD>
                    <TD>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 22, height: 22, borderRadius: "50%", background: (assignee?.color || "#888") + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: assignee?.color || "#888" }}>
                          {assignee?.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <span style={{ fontSize: 13 }}>{assignee?.name}</span>
                      </div>
                    </TD>
                    <TD style={{ fontSize: 12, color: overdue ? "#a32d2d" : "var(--color-text-secondary)" }}>
                      {due.toLocaleDateString("pl-PL")}
                      {overdue && <div style={{ fontSize: 10, color: "#a32d2d" }}>PRZETERMINOWANE</div>}
                    </TD>
                    <TD><PriorityBadge priority={t.priority} /></TD>
                    <TD><StatusBadge status={t.status} /></TD>
                    <TD>
                      <div style={{ display: "flex", gap: 4 }}>
                        <Btn onClick={() => setEditTask(t)} variant="ghost" size="sm" icon="edit" />
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </Table>
          </Card>
        </div>
      )}

      {taskModal && <TaskModal onClose={() => setTaskModal(false)} />}
      {editTask && <TaskModal task={editTask} onClose={() => setEditTask(null)} />}
    </div>
  );
}
