import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, StatusBadge, Modal, FormField, Input, Select, Table, TR, TD, Stat } from "../components/ui";

function InvoiceModal({ inv, onClose }) {
  const { data, addItem, updateItem, currentUser } = useApp();
  const [form, setForm] = useState(inv ? { ...inv } : {
    number: `FV/${new Date().getFullYear()}/${String(data.invoices.length + 1).padStart(3, "0")}`,
    client: "", caseId: data.cases[0]?.id || "",
    amount: 0, tax: 0.23, status: "Szkic",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    paidDate: null, ksefStatus: "Nie wysłana", issuedBy: currentUser.id,
    items: [{ desc: "Usługi prawne", hours: 1, rate: 350 }],
  });

  const total = form.items.reduce((s, i) => s + i.hours * i.rate, 0);
  const totalBrutto = total * (1 + form.tax);

  const save = () => {
    const updated = { ...form, amount: Math.round(total) };
    if (inv) updateItem("invoices", inv.id, updated);
    else addItem("invoices", { ...updated, id: "i" + Date.now() });
    onClose();
  };

  const addItem2 = () => setForm(p => ({ ...p, items: [...p.items, { desc: "", hours: 1, rate: 350 }] }));
  const updateLine = (i, k, v) => setForm(p => ({ ...p, items: p.items.map((l, idx) => idx === i ? { ...l, [k]: k === "desc" ? v : +v } : l) }));
  const removeLine = (i) => setForm(p => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }));

  return (
    <Modal title={inv ? "Edytuj fakturę" : "Nowa faktura"} onClose={onClose} width={680}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <FormField label="Numer faktury">
          <Input value={form.number} onChange={v => setForm(p => ({ ...p, number: v }))} />
        </FormField>
        <FormField label="Status">
          <Select value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))}>
            {["Szkic", "Oczekująca", "Opłacona", "Przeterminowana"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
        <FormField label="Klient *">
          <Input value={form.client} onChange={v => setForm(p => ({ ...p, client: v }))} />
        </FormField>
        <FormField label="Sprawa">
          <Select value={form.caseId} onChange={v => setForm(p => ({ ...p, caseId: v }))}>
            {data.cases.map(c => <option key={c.id} value={c.id}>{c.number}</option>)}
          </Select>
        </FormField>
        <FormField label="Data wystawienia">
          <Input type="date" value={form.issueDate} onChange={v => setForm(p => ({ ...p, issueDate: v }))} />
        </FormField>
        <FormField label="Termin płatności">
          <Input type="date" value={form.dueDate} onChange={v => setForm(p => ({ ...p, dueDate: v }))} />
        </FormField>
        <FormField label="Stawka VAT">
          <Select value={form.tax} onChange={v => setForm(p => ({ ...p, tax: +v }))}>
            <option value={0.23}>23%</option>
            <option value={0.08}>8%</option>
            <option value={0}>0%</option>
          </Select>
        </FormField>
        <FormField label="KSeF">
          <Select value={form.ksefStatus} onChange={v => setForm(p => ({ ...p, ksefStatus: v }))}>
            {["Nie wysłana", "Wysłana", "Wystawiona", "Błąd"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <label style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Pozycje faktury</label>
          <Btn onClick={addItem2} variant="secondary" size="sm" icon="plus">Dodaj pozycję</Btn>
        </div>
        <div style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "var(--color-background-secondary)" }}>
                {["Opis", "Godziny", "Stawka (zł/h)", "Wartość", ""].map(h => (
                  <th key={h} style={{ padding: "6px 10px", textAlign: "left", fontSize: 11, color: "var(--color-text-secondary)", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {form.items.map((item, i) => (
                <tr key={i} style={{ borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                  <td style={{ padding: "6px 8px" }}>
                    <input value={item.desc} onChange={e => updateLine(i, "desc", e.target.value)}
                      style={{ width: "100%", fontSize: 13, border: "none", background: "transparent", color: "var(--color-text-primary)" }} />
                  </td>
                  <td style={{ padding: "6px 8px", width: 70 }}>
                    <input type="number" value={item.hours} onChange={e => updateLine(i, "hours", e.target.value)} min={0} step={0.5}
                      style={{ width: "100%", fontSize: 13, border: "none", background: "transparent", color: "var(--color-text-primary)", textAlign: "right" }} />
                  </td>
                  <td style={{ padding: "6px 8px", width: 90 }}>
                    <input type="number" value={item.rate} onChange={e => updateLine(i, "rate", e.target.value)} min={0}
                      style={{ width: "100%", fontSize: 13, border: "none", background: "transparent", color: "var(--color-text-primary)", textAlign: "right" }} />
                  </td>
                  <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: 500 }}>
                    {(item.hours * item.rate).toLocaleString("pl-PL")} zł
                  </td>
                  <td style={{ padding: "6px 8px" }}>
                    <button onClick={() => removeLine(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14 }}>
                      <i className="ti ti-x" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ textAlign: "right", marginTop: 10, fontSize: 14 }}>
          <span style={{ color: "var(--color-text-secondary)" }}>Netto: {total.toLocaleString("pl-PL")} zł · VAT ({Math.round(form.tax * 100)}%): {Math.round(total * form.tax).toLocaleString("pl-PL")} zł · </span>
          <strong>Brutto: {Math.round(totalBrutto).toLocaleString("pl-PL")} zł</strong>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
        <Btn onClick={save} variant="gold" icon="check">Zapisz fakturę</Btn>
      </div>
    </Modal>
  );
}

const KSEF_COLOR = { "Wystawiona": "green", "Wysłana": "teal", "Nie wysłana": "gray", "Błąd": "red" };
const INV_STATUS_COLOR = { "Opłacona": "green", "Oczekująca": "amber", "Przeterminowana": "red", "Szkic": "gray" };

export function Invoices() {
  const { data, updateItem, deleteItem, currentUser } = useApp();
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);

  const totalPaid = data.invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0);
  const totalPending = data.invoices.filter(i => i.status === "Oczekująca").reduce((s, i) => s + i.amount, 0);
  const totalOverdue = data.invoices.filter(i => i.status === "Przeterminowana").reduce((s, i) => s + i.amount, 0);

  const invoices = filter === "all" ? data.invoices : data.invoices.filter(i => i.status === filter);

  const sendToKsef = (inv) => {
    updateItem("invoices", inv.id, { ksefStatus: "Wystawiona" });
  };

  const markPaid = (inv) => {
    updateItem("invoices", inv.id, { status: "Opłacona", paidDate: new Date().toISOString().slice(0, 10) });
  };

  return (
    <div>
      <PageHeader title="Faktury" subtitle="Wystawianie i zarządzanie fakturami"
        action={["Partner", "Sekretariat"].includes(currentUser.role) && <Btn onClick={() => setCreating(true)} variant="gold" icon="plus" size="sm">Nowa faktura</Btn>}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
        <Stat label="Opłacone" value={`${totalPaid.toLocaleString("pl-PL")} zł`} color="#1d9e75" icon="check" />
        <Stat label="Oczekujące" value={`${totalPending.toLocaleString("pl-PL")} zł`} color="#ba7517" icon="clock" />
        <Stat label="Przeterminowane" value={`${totalOverdue.toLocaleString("pl-PL")} zł`} color="#e24b4a" icon="alert-triangle" />
      </div>

      <Card style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["all", "Szkic", "Oczekująca", "Opłacona", "Przeterminowana"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
              background: filter === f ? "#0f1923" : "var(--color-background-secondary)",
              color: filter === f ? "#f0e8d8" : "var(--color-text-secondary)",
              border: "0.5px solid var(--color-border-secondary)",
            }}>
              {f === "all" ? "Wszystkie" : f}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <Table headers={["Numer", "Klient", "Kwota netto", "Brutto", "Wystawiona", "Termin", "Status", "KSeF", ""]}>
          {invoices.map(inv => {
            const brutto = Math.round(inv.amount * (1 + inv.tax));
            const isOverdue = inv.status === "Oczekująca" && new Date(inv.dueDate) < new Date();
            return (
              <TR key={inv.id}>
                <TD style={{ fontFamily: "monospace", fontSize: 12 }}>{inv.number}</TD>
                <TD style={{ fontWeight: 500, fontSize: 13 }}>{inv.client}</TD>
                <TD style={{ fontSize: 13 }}>{inv.amount.toLocaleString("pl-PL")} zł</TD>
                <TD style={{ fontWeight: 500 }}>{brutto.toLocaleString("pl-PL")} zł</TD>
                <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{new Date(inv.issueDate).toLocaleDateString("pl-PL")}</TD>
                <TD style={{ fontSize: 12, color: isOverdue ? "#a32d2d" : "var(--color-text-secondary)" }}>
                  {new Date(inv.dueDate).toLocaleDateString("pl-PL")}
                  {isOverdue && <div style={{ fontSize: 10, color: "#a32d2d" }}>PRZETERMINOWANA</div>}
                </TD>
                <TD><Badge label={inv.status} color={INV_STATUS_COLOR[inv.status] || "gray"} /></TD>
                <TD><Badge label={inv.ksefStatus} color={KSEF_COLOR[inv.ksefStatus] || "gray"} /></TD>
                <TD>
                  <div style={{ display: "flex", gap: 4 }}>
                    {inv.ksefStatus === "Nie wysłana" && <Btn onClick={() => sendToKsef(inv)} variant="secondary" size="sm" icon="send">KSeF</Btn>}
                    {inv.status === "Oczekująca" && <Btn onClick={() => markPaid(inv)} variant="secondary" size="sm" icon="check">Opłacona</Btn>}
                    {["Partner", "Sekretariat"].includes(currentUser.role) && (
                      <>
                        <Btn onClick={() => setEditing(inv)} variant="ghost" size="sm" icon="edit" />
                        <Btn onClick={() => deleteItem("invoices", inv.id)} variant="ghost" size="sm" icon="trash" />
                      </>
                    )}
                  </div>
                </TD>
              </TR>
            );
          })}
        </Table>
      </Card>

      {creating && <InvoiceModal onClose={() => setCreating(false)} />}
      {editing && <InvoiceModal inv={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
