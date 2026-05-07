import { useApp } from "../context/AppContext";
import { Card, PageHeader, StatusBadge, PriorityBadge, Stat } from "../components/ui";

export function Dashboard() {
  const { data, currentUser } = useApp();

  const activeCases = data.cases.filter(c => c.status === "Aktywna").length;
  const pendingInvoices = data.invoices.filter(i => i.status === "Oczekująca" || i.status === "Przeterminowana").length;
  const totalRevenue = data.invoices.filter(i => i.status === "Opłacona").reduce((s, i) => s + i.amount, 0);
  const upcomingHearings = data.hearings.filter(h => h.status === "Nadchodzące").length;
  const myTasks = data.tasks.filter(t => t.assignedTo === currentUser.id && t.status !== "Zakończone");
  const recentCases = [...data.cases].sort((a, b) => new Date(b.openDate) - new Date(a.openDate)).slice(0, 5);
  const nearestHearings = [...data.hearings].filter(h => h.status !== "Zakończone").sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);

  const myCase = (userId) => data.cases.find(c => c.assignedTo === userId);

  return (
    <div>
      <PageHeader title={`Dzień dobry, ${currentUser.name.split(" ")[0]}`} subtitle="Oto podsumowanie aktywności kancelarii" />

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: "1.5rem" }}>
        <Stat label="Aktywne sprawy" value={activeCases} color="#c9a84c" icon="folder-open" />
        <Stat label="Faktury do opłacenia" value={pendingInvoices} color="#e24b4a" icon="receipt" />
        <Stat label="Przychód (opłacone)" value={`${totalRevenue.toLocaleString("pl-PL")} zł`} color="#1d9e75" icon="coin" />
        <Stat label="Nadchodzące rozprawy" value={upcomingHearings} color="#378add" icon="gavel" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
        {/* Recent cases */}
        <Card>
          <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500, color: "var(--color-text-secondary)" }}>
            <i className="ti ti-folder" style={{ marginRight: 6 }} aria-hidden="true" />Ostatnie sprawy
          </h3>
          <div>
            {recentCases.map(c => {
              const lawyer = data.users.find(u => u.id === c.assignedTo);
              return (
                <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c.number} · {lawyer?.name}</div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Upcoming hearings */}
        <Card>
          <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500, color: "var(--color-text-secondary)" }}>
            <i className="ti ti-calendar" style={{ marginRight: 6 }} aria-hidden="true" />Najbliższe terminy
          </h3>
          <div>
            {nearestHearings.map(h => {
              const c = data.cases.find(ca => ca.id === h.caseId);
              const d = new Date(h.date);
              const daysLeft = Math.ceil((d - new Date()) / 86400000);
              return (
                <div key={h.id} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", alignItems: "flex-start" }}>
                  <div style={{ textAlign: "center", minWidth: 44, background: daysLeft <= 7 ? "#fcebeb" : "var(--color-background-secondary)", borderRadius: 6, padding: "4px 0" }}>
                    <div style={{ fontSize: 16, fontWeight: 500, color: daysLeft <= 7 ? "#a32d2d" : "var(--color-text-primary)" }}>{d.getDate()}</div>
                    <div style={{ fontSize: 10, color: daysLeft <= 7 ? "#a32d2d" : "var(--color-text-secondary)" }}>{d.toLocaleString("pl-PL", { month: "short" })}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{h.title}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{h.time} · {h.court}</div>
                    {daysLeft <= 7 && <div style={{ fontSize: 11, color: "#a32d2d", marginTop: 2 }}>Za {daysLeft} {daysLeft === 1 ? "dzień" : "dni"}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        {/* My tasks */}
        <Card>
          <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500, color: "var(--color-text-secondary)" }}>
            <i className="ti ti-checklist" style={{ marginRight: 6 }} aria-hidden="true" />Moje zadania
          </h3>
          {myTasks.length === 0 && <p style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>Brak przypisanych zadań</p>}
          {myTasks.map(t => {
            const c = data.cases.find(ca => ca.id === t.caseId);
            return (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                <i className={`ti ti-${t.status === "W trakcie" ? "loader" : "circle"}`} style={{ fontSize: 16, color: t.status === "W trakcie" ? "#c9a84c" : "var(--color-text-secondary)" }} aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13 }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c?.number}</div>
                </div>
                <PriorityBadge priority={t.priority} />
              </div>
            );
          })}
        </Card>

        {/* Team overview */}
        <Card>
          <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 500, color: "var(--color-text-secondary)" }}>
            <i className="ti ti-users" style={{ marginRight: 6 }} aria-hidden="true" />Zespół
          </h3>
          {data.users.map(u => {
            const userCases = data.cases.filter(c => c.assignedTo === u.id && c.status === "Aktywna").length;
            const userTasks = data.tasks.filter(t => t.assignedTo === u.id && t.status !== "Zakończone").length;
            return (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: u.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: u.color, fontWeight: 500 }}>
                  {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{u.role}</div>
                </div>
                <div style={{ textAlign: "right", fontSize: 12, color: "var(--color-text-secondary)" }}>
                  <div>{userCases} spraw</div>
                  <div>{userTasks} zadań</div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
