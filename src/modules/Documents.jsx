import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PageHeader, Card, Btn, Badge, StatusBadge, Modal, FormField, Input, Select, Table, TR, TD } from "../components/ui";

const DOC_TYPES = ["Pozew", "Umowa", "Pismo", "Wyrok", "Ugoda", "Inne"];

function UploadModal({ onClose }) {
  const { data, addItem, currentUser } = useApp();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]);
  const [caseId, setCaseId] = useState(data.cases[0]?.id || "");
  const [processing, setProcessing] = useState([]);
  const [results, setResults] = useState([]);

  const simulate = () => {
    const mockFiles = [
      { name: "Pismo_procesowe_2025.pdf", size: "287 KB", type: "Pismo" },
      { name: "Umowa_zlecenie.docx", size: "142 KB", type: "Umowa" },
      { name: "Pozew_kopia.pdf", size: "324 KB", type: "Pozew" },
    ];
    setFiles(mockFiles);
    setStep(2);
  };

  const processFiles = () => {
    setStep(3);
    const total = files.length;
    let done = 0;
    setProcessing(files.map(f => ({ ...f, status: "Przetwarzanie OCR…" })));
    const interval = setInterval(() => {
      done++;
      setProcessing(prev => prev.map((f, i) => i < done ? { ...f, status: "Gotowy" } : f));
      if (done >= total) {
        clearInterval(interval);
        const existingNames = data.documents.map(d => d.size);
        setResults(files.map((f, i) => ({
          ...f,
          id: "d" + Date.now() + i,
          caseId,
          uploadDate: new Date().toISOString().slice(0, 10),
          uploadedBy: currentUser.id,
          ocr: true,
          duplicate: f.size === "324 KB",
          status: f.size === "324 KB" ? "Duplikat" : "Oczekujący",
          tags: [f.type.toLowerCase()],
        })));
        setStep(4);
      }
    }, 800);
  };

  const acceptAll = () => {
    results.filter(r => !r.duplicate).forEach(r => addItem("documents", r));
    onClose();
  };

  return (
    <Modal title="Prześlij dokumenty" onClose={onClose} width={600}>
      {step === 1 && (
        <>
          <FormField label="Sprawa">
            <Select value={caseId} onChange={setCaseId}>
              {data.cases.map(c => <option key={c.id} value={c.id}>{c.number} – {c.title}</option>)}
            </Select>
          </FormField>
          <div style={{ border: "1.5px dashed var(--color-border-secondary)", borderRadius: 8, padding: "2.5rem", textAlign: "center", cursor: "pointer", background: "var(--color-background-secondary)", marginBottom: "1rem" }}
            onClick={simulate}>
            <i className="ti ti-cloud-upload" style={{ fontSize: 36, color: "var(--color-text-secondary)" }} aria-hidden="true" />
            <p style={{ margin: "8px 0 0", fontSize: 14, color: "var(--color-text-secondary)" }}>Przeciągnij pliki lub kliknij, aby wybrać</p>
            <p style={{ margin: 4, fontSize: 12, color: "var(--color-text-secondary)" }}>Obsługiwane: PDF, DOCX, XLSX, JPG, PNG (demo: kliknij)</p>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "0 0 1rem" }}>Wybrano {files.length} pliki do przesłania:</p>
          {files.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--color-background-secondary)", borderRadius: 6, marginBottom: 6 }}>
              <i className="ti ti-file" style={{ fontSize: 18, color: "var(--color-text-secondary)" }} aria-hidden="true" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{f.name}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{f.size} · {f.type}</div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "1rem" }}>
            <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
            <Btn onClick={processFiles} variant="gold" icon="scan">Przetwórz z OCR</Btn>
          </div>
        </>
      )}
      {step === 3 && (
        <div style={{ padding: "1rem 0" }}>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: "1rem" }}>Analiza OCR i weryfikacja duplikatów…</p>
          {processing.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <i className={`ti ti-${f.status === "Gotowy" ? "check" : "loader"}`} style={{ fontSize: 16, color: f.status === "Gotowy" ? "#1d9e75" : "#c9a84c" }} aria-hidden="true" />
              <div style={{ flex: 1, fontSize: 13 }}>{f.name}</div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{f.status}</div>
            </div>
          ))}
        </div>
      )}
      {step === 4 && (
        <>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "0 0 1rem" }}>Analiza zakończona:</p>
          {results.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: r.duplicate ? "#fcebeb" : "var(--color-background-secondary)", borderRadius: 6, marginBottom: 6, border: r.duplicate ? "0.5px solid #f7c1c1" : "0.5px solid transparent" }}>
              <i className={`ti ti-${r.duplicate ? "alert-triangle" : "check"}`} style={{ fontSize: 18, color: r.duplicate ? "#a32d2d" : "#1d9e75" }} aria-hidden="true" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                {r.duplicate && <div style={{ fontSize: 11, color: "#a32d2d" }}>Wykryto duplikat – plik zostanie pominięty</div>}
                {!r.duplicate && <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>OCR zakończony · gotowy do akceptacji</div>}
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "1rem" }}>
            <Btn onClick={onClose} variant="secondary">Anuluj</Btn>
            <Btn onClick={acceptAll} variant="gold" icon="download">Zapisz ({results.filter(r => !r.duplicate).length} dokumenty)</Btn>
          </div>
        </>
      )}
    </Modal>
  );
}

export function Documents() {
  const { data, updateItem, deleteItem, currentUser } = useApp();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const docs = data.documents.filter(d => {
    if (filter === "duplicates" && !d.duplicate) return false;
    if (filter === "pending" && d.status !== "Oczekujący") return false;
    if (filter === "ocr" && !d.ocr) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const dupCount = data.documents.filter(d => d.duplicate).length;
  const pendingCount = data.documents.filter(d => d.status === "Oczekujący").length;

  return (
    <div>
      <PageHeader title="Dokumenty" subtitle={`${data.documents.length} dokumentów · ${dupCount} duplikatów · ${pendingCount} oczekujących`}
        action={<Btn onClick={() => setUploading(true)} variant="gold" icon="upload" size="sm">Prześlij dokumenty</Btn>}
      />

      {dupCount > 0 && (
        <div style={{ background: "#fcebeb", border: "0.5px solid #f7c1c1", borderRadius: 8, padding: "10px 16px", marginBottom: "1rem", display: "flex", alignItems: "center", gap: 10 }}>
          <i className="ti ti-alert-triangle" style={{ color: "#a32d2d", fontSize: 18 }} aria-hidden="true" />
          <span style={{ fontSize: 14, color: "#a32d2d" }}>Wykryto {dupCount} duplikat{dupCount > 1 ? "ów" : ""}. Sprawdź i usuń zbędne kopie.</span>
          <Btn onClick={() => setFilter("duplicates")} variant="danger" size="sm">Pokaż duplikaty</Btn>
        </div>
      )}

      <Card style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Szukaj dokumentów…"
            style={{ flex: 1, minWidth: 200, fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }} />
          {[
            { k: "all", l: "Wszystkie" }, { k: "pending", l: `Oczekujące (${pendingCount})` },
            { k: "duplicates", l: `Duplikaty (${dupCount})` }, { k: "ocr", l: "Z OCR" },
          ].map(({ k, l }) => (
            <button key={k} onClick={() => setFilter(k)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
              background: filter === k ? "#0f1923" : "var(--color-background-secondary)",
              color: filter === k ? "#f0e8d8" : "var(--color-text-secondary)",
              border: "0.5px solid var(--color-border-secondary)",
            }}>{l}</button>
          ))}
        </div>
      </Card>

      <Card>
        <Table headers={["Nazwa", "Typ", "Sprawa", "Przesłany", "Rozmiar", "OCR", "Status", ""]}>
          {docs.map(d => {
            const c = data.cases.find(ca => ca.id === d.caseId);
            const uploader = data.users.find(u => u.id === d.uploadedBy);
            return (
              <TR key={d.id} onClick={() => setPreview(d)}>
                <TD>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <i className={`ti ti-file-${d.name.endsWith(".pdf") ? "type-pdf" : "text"}`} style={{ fontSize: 18, color: d.duplicate ? "#a32d2d" : "var(--color-text-secondary)", flexShrink: 0 }} aria-hidden="true" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: d.duplicate ? 500 : 400 }}>{d.name}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>przez {uploader?.name}</div>
                    </div>
                  </div>
                </TD>
                <TD><Badge label={d.type} color="blue" /></TD>
                <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c?.number || "—"}</TD>
                <TD style={{ fontSize: 12 }}>{new Date(d.uploadDate).toLocaleDateString("pl-PL")}</TD>
                <TD style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{d.size}</TD>
                <TD>
                  {d.ocr ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#1d9e75" }}>
                      <i className="ti ti-scan" aria-hidden="true" />OCR
                    </span>
                  ) : <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>—</span>}
                </TD>
                <TD><StatusBadge status={d.status} /></TD>
                <TD>
                  <div style={{ display: "flex", gap: 4 }} onClick={e => e.stopPropagation()}>
                    {d.status === "Oczekujący" && ["Partner", "Adwokat"].includes(currentUser.role) && (
                      <Btn onClick={() => updateItem("documents", d.id, { status: "Zaakceptowany" })} variant="secondary" size="sm" icon="check" />
                    )}
                    <Btn onClick={() => deleteItem("documents", d.id)} variant="ghost" size="sm" icon="trash" />
                  </div>
                </TD>
              </TR>
            );
          })}
        </Table>
      </Card>

      {preview && (
        <Modal title={preview.name} onClose={() => setPreview(null)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: "1rem" }}>
            {[
              ["Typ", preview.type], ["Status", preview.status],
              ["Rozmiar", preview.size], ["OCR", preview.ocr ? "Tak" : "Nie"],
              ["Data przesłania", new Date(preview.uploadDate).toLocaleDateString("pl-PL")],
              ["Duplikat", preview.duplicate ? "TAK" : "Nie"],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 6, padding: "8px 12px" }}>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 500, color: k === "Duplikat" && v === "TAK" ? "#a32d2d" : "var(--color-text-primary)" }}>{v}</div>
              </div>
            ))}
          </div>
          {preview.tags.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {preview.tags.map(t => <Badge key={t} label={`#${t}`} color="gray" />)}
            </div>
          )}
          {preview.ocr && (
            <div style={{ marginTop: "1rem", background: "var(--color-background-secondary)", borderRadius: 8, padding: "1rem" }}>
              <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px" }}>Treść OCR (fragment):</p>
              <p style={{ fontSize: 13, margin: 0, lineHeight: 1.7 }}>Sąd Rejonowy w Warszawie, Wydział Cywilny, dnia {new Date(preview.uploadDate).toLocaleDateString("pl-PL")}… [tekst wyekstrahowany z dokumentu przez OCR]</p>
            </div>
          )}
        </Modal>
      )}

      {uploading && <UploadModal onClose={() => setUploading(false)} />}
    </div>
  );
}
