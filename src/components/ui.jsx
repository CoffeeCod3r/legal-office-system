export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 400, color: "var(--color-text-primary)", margin: 0, letterSpacing: -0.5 }}>{title}</h1>
        {subtitle && <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: "var(--color-background-primary)",
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: 12,
      padding: "1.25rem",
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Badge({ label, color = "gray" }) {
  const colors = {
    gray: { bg: "#f1efe8", text: "#5f5e5a" },
    green: { bg: "#eaf3de", text: "#3b6d11" },
    red: { bg: "#fcebeb", text: "#a32d2d" },
    amber: { bg: "#faeeda", text: "#854f0b" },
    blue: { bg: "#e6f1fb", text: "#185fa5" },
    purple: { bg: "#eeedfe", text: "#534ab7" },
    teal: { bg: "#e1f5ee", text: "#0f6e56" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 11, fontWeight: 500, padding: "2px 8px",
      borderRadius: 4, whiteSpace: "nowrap",
      fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)",
    }}>
      {label}
    </span>
  );
}

export function Btn({ children, onClick, variant = "primary", size = "md", icon, disabled = false }) {
  const base = {
    display: "inline-flex", alignItems: "center", gap: 6, cursor: disabled ? "not-allowed" : "pointer",
    border: "0.5px solid", borderRadius: 8, fontFamily: "inherit", transition: "all 0.15s",
    fontSize: size === "sm" ? 12 : 14, padding: size === "sm" ? "4px 10px" : "8px 16px",
    opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    primary: { background: "#0f1923", color: "#f0e8d8", borderColor: "#0f1923" },
    secondary: { background: "var(--color-background-secondary)", color: "var(--color-text-primary)", borderColor: "var(--color-border-secondary)" },
    gold: { background: "#c9a84c", color: "#0f1923", borderColor: "#c9a84c" },
    danger: { background: "var(--color-background-danger)", color: "var(--color-text-danger)", borderColor: "var(--color-border-danger)" },
    ghost: { background: "transparent", color: "var(--color-text-secondary)", borderColor: "transparent" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}>
      {icon && <i className={`ti ti-${icon}`} style={{ fontSize: size === "sm" ? 14 : 16 }} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function StatusBadge({ status }) {
  const map = {
    "Aktywna": "teal", "Zamknięta": "gray", "Zawieszona": "amber",
    "Opłacona": "green", "Oczekująca": "amber", "Przeterminowana": "red", "Szkic": "gray",
    "Zaakceptowany": "green", "Oczekujący": "amber", "Duplikat": "red",
    "W trakcie": "blue", "Do zrobienia": "gray", "Zakończone": "green",
    "Nadchodzące": "teal", "Planowane": "blue",
  };
  return <Badge label={status} color={map[status] || "gray"} />;
}

export function PriorityBadge({ priority }) {
  const map = { "Wysoki": "red", "Średni": "amber", "Niski": "teal" };
  return <Badge label={priority} color={map[priority] || "gray"} />;
}

export function Modal({ title, children, onClose, width = 600 }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: "var(--color-background-primary)",
        borderRadius: 12, width: Math.min(width, window.innerWidth - 48),
        maxHeight: "90vh", display: "flex", flexDirection: "column",
        border: "0.5px solid var(--color-border-secondary)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 18, display: "flex", padding: 4 }}>
            <i className="ti ti-x" aria-hidden="true" />
          </button>
        </div>
        <div style={{ padding: "1.25rem", overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label style={{ display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}

export function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", boxSizing: "border-box" }} />
  );
}

export function Select({ value, onChange, children }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", fontSize: 14, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
      {children}
    </select>
  );
}

export function Stat({ label, value, color, icon }) {
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "1rem", display: "flex", alignItems: "center", gap: 12 }}>
      {icon && <div style={{ width: 40, height: 40, borderRadius: 8, background: color + "22", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: 20, color }} aria-hidden="true" />
      </div>}
      <div>
        <div style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{value}</div>
        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{label}</div>
      </div>
    </div>
  );
}

export function Table({ headers, children }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr>
            {headers.map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function TR({ children, onClick }) {
  return (
    <tr onClick={onClick} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", cursor: onClick ? "pointer" : "default", transition: "background 0.1s" }}
      onMouseEnter={e => onClick && (e.currentTarget.style.background = "var(--color-background-secondary)")}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
      {children}
    </tr>
  );
}

export function TD({ children, style = {} }) {
  return <td style={{ padding: "10px 12px", color: "var(--color-text-primary)", ...style }}>{children}</td>;
}
