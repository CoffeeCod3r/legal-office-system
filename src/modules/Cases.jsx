import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, StatusBadge, PriorityBadge, Modal, FormField, Input, Select, Table, TR, TD } from "../components/ui";

const TYPES = ["Cywilna", "Karna", "Rodzinna", "Gospodarcza", "Pracownicza", "Administracyjna"];
const STATUSES = ["Aktywna", "Zawieszona", "Zamknięta"];
const PRIORITIES = ["Wysoki", "Średni", "Niski"];

function CaseModal({ c, onClose }) {
  const { data, addItem, updateItem, currentUser } = useApp();
  const [form, setForm] = useState(c ? { ...c } : {
    number: `2025/${String(Date.now()).slice(-3)}`,
    title: "", client: "", type: "Cywilna", status: "Aktywna",
    assignedTo: currentUser.id, openDate: new Date().toISOString().slice(0, 10),
    court: "", description: "", nextHearing: "", priority: "Średni",
    billableHours: 0, hourlyRate: 350,
  });

  const save = () => {
    if (!form.title || !form.client) return;
    if (c) updateItem("cases", c.id, form);
    else addItem("cases", { ...form, id: "c" + Date.now() });
    onClose();
  };

  return (
    <Modal title={c ? "Edytuj sprawę" : "Nowa sprawa"} onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <FormField label="Numer sprawy">
          <Input value={form.number} onChange={v => setForm(p => ({ ...p, number: v }))} />
        </FormField>
        <FormField label="Priorytet">
          <Select value={form.priority} onChange={v => setForm(p => ({ ...p, priority: v }))}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </Select>
        </FormField>
      </div>
      <FormField label="Tytuł sprawy *">
        <Input value={form.title} onChange={v => setForm(p => ({ ...p, title: v }))} placeholder="Opisowy tytuł sprawy" />
      </FormField>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <FormField label="Klient *">
          <Input value={form.client} onChange={v => setForm(p => ({ ...p, client: v }))} />
        </FormField>
        <FormField label="Typ sprawy">
          <Select value={form.type} onChange={v => setForm(p => ({ ...p, type: v }))}>
            {TYPES.map(t => <option key={t}>{t}</option>)}
          </Select>
        </FormField>
        <FormField label="Status">
          <Select value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
        <FormField label="Przypisany prawnik">
          <Select value={form.assignedTo} onChange={v => setForm(p => ({ ...p, assignedTo: v }))}>
            {data.users.filter(u => ["Partner", "Adwokat", "Aplikant"].includes(u.role)).map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Data otwarcia">
          <Input type="date" value={form.openDate} onChange={v => setForm(p => ({ ...p, openDate: v }))} />
        </FormField>
        <FormField label="Następna rozprawa">
          <Input type="date" value={form.nextHearing || ""} onChange={v => setForm(p => ({ ...p, nextHearing: v }))} />
        </FormField>
        <FormField label="Stawka godzinowa (zł)">
          <Input type="number" value={form.hourlyRate} onChange={v => setForm(p => ({ ...p, hourlyRate: +v }))} />
        </FormField>
        <FormField label="Sąd">
          <Input value={form.court} onChange={v => setForm(p => ({ ...p, court: v }))} />
        </FormField>
      </div>
      <FormField label="Opis">
        <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
          rows={3} style={{ width: "100%", fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }} />
      </FormField>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
        <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
        <Btn onClick={save} variant="gold" icon="check">Zapisz</Btn>
      </div>
    </Modal>
  );
}

function ImportModal({ onClose, onImport }) {
  const [step, setStep] = useState(1);
  const [fileType, setFileType] = useState("excel");
  const [preview, setPreview] = useState(null);

  const simulateImport = () => {
    setStep(2);
    setTimeout(() => {
      setPreview([
        { number: "2025/IMP/001", title: "Sprawa importowana z Excela", client: "Klient XYZ", type: "Cywilna", status: "Aktywna" },
        { number: "2025/IMP/002", title: "Postępowanie windykacyjne", client: "Firma DEF", type: "Gospodarcza", status: "Aktywna" },
        { number: "2025/IMP/003", title: "Sprawa pracownicza nr 3", client: "Jan Kowal", type: "Pracownicza", status: "Aktywna" },
      ]);
      setStep(3);
    }, 1500);
  };

  return (
    <Modal title="Import spraw" onClose={onClose} width={600}>
      {step === 1 && (
        <>
          <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: "0 0 1rem" }}>Zaimportuj sprawy z pliku Excel (.xlsx) lub PDF.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: "1.5rem" }}>
            {["excel", "pdf"].map(t => (
              <div key={t} onClick={() => setFileType(t)} style={{
                border: `1.5px solid ${fileType === t ? "#c9a84c" : "var(--color-border-tertiary)"}`,
                borderRadius: 8, padding: "1rem", textAlign: "center", cursor: "pointer",
                background: fileType === t ? "#faeeda" : "var(--color-background-secondary)",
              }}>
                <i className={`ti ti-file-${t === "excel" ? "spreadsheet" : "type-pdf"}`} style={{ fontSize: 28, color: t === "excel" ? "#1d9e75" : "#a32d2d" }} aria-hidden="true" />
                <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6 }}>{t === "excel" ? "Excel (.xlsx)" : "PDF"}</div>
              </div>
            ))}
          </div>
          <div style={{ border: "1.5px dashed var(--color-border-secondary)", borderRadius: 8, padding: "2rem", textAlign: "center", marginBottom: "1rem", cursor: "pointer", background: "var(--color-background-secondary)" }}
            onClick={simulateImport}>
            <i className="ti ti-upload" style={{ fontSize: 32, color: "var(--color-text-secondary)" }} aria-hidden="true" />
            <p style={{ margin: "8px 0 0", color: "var(--color-text-secondary)", fontSize: 14 }}>Kliknij, aby wybrać plik lub przeciągnij tutaj</p>
            <p style={{ margin: 4, color: "var(--color-text-secondary)", fontSize: 12 }}>(demo: kliknij, aby zasymulować import)</p>
          </div>
        </>
      )}
      {step === 2 && (
        <div style={{ textAlign: "center", padding: "2rem 0" }}>
          <i className="ti ti-loader" style={{ fontSize: 36, color: "#c9a84c", animation: "spin 1s linear infinite" }} aria-hidden="true" />
          <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>Analizuję plik i kategoryzuję sprawy…</p>
        </div>
      )}
      {step === 3 && preview && (
        <>
          <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: "0 0 1rem" }}>Znaleziono {preview.length} spraw do importu:</p>
          {preview.map((p, i) => (
            <div key={i} style={{ padding: "8px 12px", borderRadius: 6, background: "var(--color-background-secondary)", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{p.title}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{p.number} · {p.client} · {p.type}</div>
              </div>
              <StatusBadge status={p.status} />
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "1rem" }}>
            <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
            <Btn onClick={() => { onImport(preview); onClose(); }} variant="gold" icon="download">Importuj wszystkie</Btn>
          </div>
        </>
      )}
    </Modal>
  );
}

export function Cases() {
  const { data, addItem, deleteItem, currentUser } = useApp();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selected, setSelected] = useState(null);

  const canManage = ["Partner", "Adwokat"].includes(currentUser.role);

  const cases = data.cases.filter(c => {
    if (filter !== "all" && c.status !== filter) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.client.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleImport = (items) => {
    items.forEach(item => addItem("cases", {
      ...item, id: "c" + Date.now() + Math.random(),
      assignedTo: currentUser.id, openDate: new Date().toISOString().slice(0, 10),
      court: "", description: "", nextHearing: null, billableHours: 0, hourlyRate: 350, priority: "Średni",
    }));
  };

  return (
    <div>
      <PageHeader title="Sprawy" subtitle={`${data.cases.filter(c => c.status === "Aktywna").length} aktywnych`}
        action={canManage && (
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={() => setImporting(true)} variant="secondary" icon="file-import" size="sm">Import</Btn>
            <Btn onClick={() => setCreating(true)} variant="gold" icon="plus" size="sm">Nowa sprawa</Btn>
          </div>
        )}
      />

      <Card style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Szukaj spraw lub klientów…"
            style={{ flex: 1, minWidth: 200, fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }} />
          {["all", "Aktywna", "Zawieszona", "Zamknięta"].map(f => (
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
        <Table headers={["Numer", "Tytuł", "Klient", "Typ", "Prawnik", "Status", "Priorytet", "Następna rozprawa", ""]}>
          {cases.map(c => {
            const lawyer = data.users.find(u => u.id === c.assignedTo);
            const tasks = data.tasks.filter(t => t.caseId === c.id && t.status !== "Zakończone").length;
            return (
              <TR key={c.id} onClick={() => setSelected(c)}>
                <TD style={{ fontFamily: "monospace", fontSize: 12 }}>{c.number}</TD>
                <TD style={{ maxWidth: 220 }}>
                  <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                  {tasks > 0 && <div style={{ fontSize: 11, color: "#c9a84c" }}>{tasks} zadań</div>}
                </TD>
                <TD>{c.client}</TD>
                <TD><Badge label={c.type} color="purple" /></TD>
                <TD style={{ fontSize: 13 }}>{lawyer?.name}</TD>
                <TD><StatusBadge status={c.status} /></TD>
                <TD><PriorityBadge priority={c.priority} /></TD>
                <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c.nextHearing ? new Date(c.nextHearing).toLocaleDateString("pl-PL") : "—"}</TD>
                <TD>
                  {canManage && (
                    <div style={{ display: "flex", gap: 4 }} onClick={e => e.stopPropagation()}>
                      <Btn onClick={() => setEditing(c)} variant="ghost" size="sm" icon="edit" />
                      <Btn onClick={() => deleteItem("cases", c.id)} variant="ghost" size="sm" icon="trash" />
                    </div>
                  )}
                </TD>
              </TR>
            );
          })}
        </Table>
      </Card>

      {/* Detail panel */}
      {selected && (
        <Modal title={selected.number} onClose={() => setSelected(null)} width={600}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: "1rem" }}>
            {[
              ["Klient", selected.client], ["Typ", selected.type], ["Status", selected.status],
              ["Priorytet", selected.priority], ["Sąd", selected.court || "—"],
              ["Data otwarcia", new Date(selected.openDate).toLocaleDateString("pl-PL")],
              ["Godz. do rozliczenia", `${selected.billableHours}h`],
              ["Wartość (szac.)", `${(selected.billableHours * selected.hourlyRate).toLocaleString("pl-PL")} zł`],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 6, padding: "8px 12px" }}>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 2 }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>
          <h4 style={{ margin: "0 0 6px", fontSize: 13, color: "var(--color-text-secondary)", fontWeight: 500 }}>Opis</h4>
          <p style={{ margin: "0 0 1rem", fontSize: 14, color: "var(--color-text-primary)", lineHeight: 1.6 }}>{selected.description || "Brak opisu."}</p>
          <h4 style={{ margin: "0 0 6px", fontSize: 13, color: "var(--color-text-secondary)", fontWeight: 500 }}>Dokumenty ({data.documents.filter(d => d.caseId === selected.id).length})</h4>
          {data.documents.filter(d => d.caseId === selected.id).map(d => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
              <i className="ti ti-file" style={{ color: "var(--color-text-secondary)" }} aria-hidden="true" />
              <span>{d.name}</span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--color-text-secondary)" }}>{d.size}</span>
              <StatusBadge status={d.status} />
            </div>
          ))}
          {canManage && (
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "1rem" }}>
              <Btn onClick={() => { setEditing(selected); setSelected(null); }} variant="secondary" icon="edit">Edytuj</Btn>
            </div>
          )}
        </Modal>
      )}

      {creating && <CaseModal onClose={() => setCreating(false)} />}
      {editing && <CaseModal c={editing} onClose={() => setEditing(null)} />}
      {importing && <ImportModal onClose={() => setImporting(false)} onImport={handleImport} />}
    </div>
  );
}
