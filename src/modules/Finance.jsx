import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, Modal, FormField, Input, Select, Table, TR, TD, Stat } from "../components/ui";

function generateMT940(invoices) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const lines = [
    `:20:LEXOFFICE${date}`,
    `:21:NONREF`,
    `:25:PL12345678901234567890123456`,
    `:28C:${date}/1`,
    `:60F:C${date}PLN${invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0).toFixed(2)}`,
    ...invoices.filter(i => i.status === "Opłacona" && i.paidDate).map(i =>
      `:61:${i.paidDate?.replace(/-/g, "").slice(2)}C${i.amount.toFixed(2)}NTRFNONREF\n:86:${i.number} ${i.client}`
    ),
    `:62F:C${date}PLN${invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0).toFixed(2)}`,
  ];
  return lines.join("\n");
}

export function Finance() {
  const { data, addItem, currentUser } = useApp();
  const [tab, setTab] = useState("mt940");
  const [mt940, setMt940] = useState(null);
  const [newEntry, setNewEntry] = useState(null);

  const canEdit = ["Partner"].includes(currentUser.role);

  const totalBilled = data.timeEntries.reduce((s, t) => s + t.hours, 0);
  const totalUnbilled = data.timeEntries.filter(t => !t.billed).reduce((s, t) => s + t.hours, 0);
  const totalRevenue = data.invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0);

  const lawyerStats = data.users.filter(u => ["Partner", "Adwokat", "Aplikant"].includes(u.role)).map(u => {
    const entries = data.timeEntries.filter(te => te.userId === u.id);
    const hours = entries.reduce((s, t) => s + t.hours, 0);
    const billed = entries.filter(t => t.billed).reduce((s, t) => s + t.hours, 0);
    const cases = data.cases.filter(c => c.assignedTo === u.id);
    const revenue = cases.reduce((s, c) => s + c.billableHours * c.hourlyRate, 0);
    return { ...u, hours, billed, unbilled: hours - billed, revenue };
  });

  const paymentSchedule = [...data.invoices]
    .filter(i => i.status !== "Opłacona" && i.status !== "Szkic")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .map(i => ({ ...i, daysLeft: Math.ceil((new Date(i.dueDate) - new Date()) / 86400000) }));

  const saveEntry = (e) => {
    addItem("timeEntries", { ...e, id: "te" + Date.now(), billed: false });
    setNewEntry(null);
  };

  return (
    <div>
      <PageHeader title="Finanse" subtitle="MT940, harmonogram płatności, rozliczenia godzinowe" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
        <Stat label="Przychód (opłacone)" value={`${totalRevenue.toLocaleString("pl-PL")} zł`} color="#1d9e75" icon="trending-up" />
        <Stat label="Łącznie godzin" value={`${totalBilled}h`} color="#c9a84c" icon="clock" />
        <Stat label="Nierozliczone godziny" value={`${totalUnbilled}h`} color="#e24b4a" icon="alert-circle" />
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: "1.5rem" }}>
        {[["mt940", "MT940"], ["schedule", "Harmonogram płatności"], ["hours", "Rozliczenia godzinowe"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            padding: "10px 20px", fontSize: 14, background: "none", border: "none", cursor: "pointer",
            borderBottom: tab === k ? "2px solid #c9a84c" : "2px solid transparent",
            color: tab === k ? "var(--color-text-primary)" : "var(--color-text-secondary)",
            fontFamily: "inherit",
          }}>{l}</button>
        ))}
      </div>

      {tab === "mt940" && (
        <div>
          <Card style={{ marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>Generowanie MT940</h3>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--color-text-secondary)" }}>Standard wymiany danych bankowych dla opłaconych faktur</p>
              </div>
              <Btn onClick={() => setMt940(generateMT940(data.invoices))} variant="gold" icon="file-code">Generuj MT940</Btn>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[
                ["Transakcje", data.invoices.filter(i => i.status === "Opłacona").length],
                ["Suma obrotów", `${data.invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0).toLocaleString("pl-PL")} zł`],
                ["Numer rachunku", "PL12 3456 7890 1234 5678 9012 3456"],
              ].map(([k, v]) => (
                <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "10px 14px" }}>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          </Card>
          {mt940 && (
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Wygenerowany plik MT940</h4>
                <Btn onClick={() => {
                  const b = new Blob([mt940], { type: "text/plain" });
                  const a = document.createElement("a"); a.href = URL.createObjectURL(b);
                  a.download = "statement.mt940"; a.click();
                }} variant="secondary" size="sm" icon="download">Pobierz</Btn>
              </div>
              <pre style={{ fontSize: 12, background: "var(--color-background-tertiary)", borderRadius: 6, padding: "1rem", overflow: "auto", margin: 0, fontFamily: "monospace", lineHeight: 1.6, color: "var(--color-text-primary)" }}>
                {mt940}
              </pre>
            </Card>
          )}
        </div>
      )}

      {tab === "schedule" && (
        <Card>
          <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500 }}>Harmonogram płatności</h3>
          {paymentSchedule.length === 0 && <p style={{ color: "var(--color-text-secondary)", fontSize: 14 }}>Brak nadchodzących płatności.</p>}
          <Table headers={["Faktura", "Klient", "Kwota", "Termin", "Dni do terminu", "Status"]}>
            {paymentSchedule.map(i => (
              <TR key={i.id}>
                <TD style={{ fontFamily: "monospace", fontSize: 12 }}>{i.number}</TD>
                <TD style={{ fontWeight: 500, fontSize: 13 }}>{i.client}</TD>
                <TD>{Math.round(i.amount * (1 + i.tax)).toLocaleString("pl-PL")} zł</TD>
                <TD style={{ fontSize: 12 }}>{new Date(i.dueDate).toLocaleDateString("pl-PL")}</TD>
                <TD>
                  <span style={{ fontWeight: 500, color: i.daysLeft < 0 ? "#a32d2d" : i.daysLeft <= 7 ? "#ba7517" : "#3b6d11" }}>
                    {i.daysLeft < 0 ? `${Math.abs(i.daysLeft)} dni po terminie` : i.daysLeft === 0 ? "dziś" : `${i.daysLeft} dni`}
                  </span>
                </TD>
                <TD>
                  <Badge label={i.status} color={i.status === "Przeterminowana" ? "red" : "amber"} />
                </TD>
              </TR>
            ))}
          </Table>
        </Card>
      )}

      {tab === "hours" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <div />
            <Btn onClick={() => setNewEntry({ caseId: data.cases[0]?.id, userId: currentUser.id, date: new Date().toISOString().slice(0, 10), hours: 1, description: "" })} variant="gold" icon="plus" size="sm">Dodaj godziny</Btn>
          </div>

          {/* Lawyer summary */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: "1.5rem" }}>
            {lawyerStats.map(u => (
              <Card key={u.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: u.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: u.color, fontWeight: 500 }}>
                    {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{u.role}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {[["Łącznie", `${u.hours}h`], ["Rozliczone", `${u.billed}h`], ["Nierozliczone", `${u.unbilled}h`], ["Przychód", `${u.revenue.toLocaleString("pl-PL")} zł`]].map(([k, v]) => (
                    <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 6, padding: "6px 10px" }}>
                      <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{k}</div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500 }}>Wpisy godzinowe</h3>
            <Table headers={["Data", "Prawnik", "Sprawa", "Opis", "Godziny", "Rozliczone"]}>
              {data.timeEntries.map(te => {
                const user = data.users.find(u => u.id === te.userId);
                const c = data.cases.find(ca => ca.id === te.caseId);
                return (
                  <TR key={te.id}>
                    <TD style={{ fontSize: 12 }}>{new Date(te.date).toLocaleDateString("pl-PL")}</TD>
                    <TD style={{ fontSize: 13 }}>{user?.name}</TD>
                    <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c?.number}</TD>
                    <TD style={{ fontSize: 13 }}>{te.description}</TD>
                    <TD style={{ fontWeight: 500 }}>{te.hours}h</TD>
                    <TD>
                      {te.billed
                        ? <Badge label="Tak" color="green" />
                        : <Badge label="Nie" color="amber" />}
                    </TD>
                  </TR>
                );
              })}
            </Table>
          </Card>
        </div>
      )}

      {newEntry && (
        <Modal title="Dodaj wpis godzinowy" onClose={() => setNewEntry(null)}>
          <FormField label="Sprawa">
            <Select value={newEntry.caseId} onChange={v => setNewEntry(p => ({ ...p, caseId: v }))}>
              {data.cases.map(c => <option key={c.id} value={c.id}>{c.number} – {c.client}</option>)}
            </Select>
          </FormField>
          <FormField label="Prawnik">
            <Select value={newEntry.userId} onChange={v => setNewEntry(p => ({ ...p, userId: v }))}>
              {data.users.filter(u => ["Partner", "Adwokat", "Aplikant"].includes(u.role)).map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Data">
            <Input type="date" value={newEntry.date} onChange={v => setNewEntry(p => ({ ...p, date: v }))} />
          </FormField>
          <FormField label="Liczba godzin">
            <Input type="number" value={newEntry.hours} onChange={v => setNewEntry(p => ({ ...p, hours: +v }))} />
          </FormField>
          <FormField label="Opis">
            <Input value={newEntry.description} onChange={v => setNewEntry(p => ({ ...p, description: v }))} placeholder="Np. Przygotowanie pisma procesowego" />
          </FormField>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
            <Btn onClick={() => setNewEntry(null)} variant="secondary">Anuluj</Btn>
            <Btn onClick={() => saveEntry(newEntry)} variant="gold" icon="check">Zapisz</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
