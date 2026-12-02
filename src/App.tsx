import { useEffect, useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
type Screen =
  | "splash" | "login" | "register" | "home" | "createEvent"
  | "eventDetails" | "guests" | "tasks" | "budget" | "suppliers" | "profile";

type Tab = "home" | "events" | "profile";

interface Guest {
  id: number; name: string; contact: string; status: "Confirmado" | "Pendente";
}
interface Task {
  id: number; title: string; done: boolean;
}
interface Supplier {
  id: number; name: string; category: string; contact: string;
}
interface BudgetItem {
  id: number; description: string; value: number; paid: boolean;
}
interface Event {
  id: number; name: string; date: string; time: string;
  location: string; budget: string;
  guests: Guest[]; tasks: Task[]; suppliers: Supplier[]; budgetItems: BudgetItem[];
}
interface UserProfile {
  name: string; email: string; phone: string;
}

// ── Seed data ──────────────────────────────────────────────────────────────
const seedEvents: Event[] = [
  {
    id: 1, name: "Aniversário da Maria", date: "2026-10-15", time: "18:00",
    location: "Salão Festa Bela, SP", budget: "3500",
    guests: [
      { id: 1, name: "João Silva", contact: "(11) 99999-0001", status: "Confirmado" },
      { id: 2, name: "Ana Costa", contact: "(11) 99999-0002", status: "Pendente" },
      { id: 3, name: "Pedro Lima", contact: "(11) 99999-0003", status: "Confirmado" },
      { id: 4, name: "Carla Mendes", contact: "(11) 99999-0004", status: "Pendente" },
    ],
    tasks: [
      { id: 1, title: "Contratar DJ", done: true },
      { id: 2, title: "Encomendar bolo", done: false },
      { id: 3, title: "Enviar convites", done: true },
      { id: 4, title: "Confirmar buffet", done: false },
    ],
    suppliers: [
      { id: 1, name: "Buffet Sabor & Arte", category: "Alimentação", contact: "(11) 3344-5566" },
      { id: 2, name: "DJ Marcos", category: "Música", contact: "(11) 99888-7766" },
    ],
    budgetItems: [
      { id: 1, description: "Buffet", value: 1800, paid: true },
      { id: 2, description: "Decoração", value: 600, paid: false },
      { id: 3, description: "DJ", value: 700, paid: false },
      { id: 4, description: "Bolo", value: 400, paid: false },
    ],
  },
  {
    id: 2, name: "Churrasco do Roberto", date: "2026-10-28", time: "12:00",
    location: "Casa do Roberto, Campinas", budget: "1200",
    guests: [
      { id: 1, name: "Fernanda Dias", contact: "(19) 99777-1122", status: "Confirmado" },
      { id: 2, name: "Lucas Rocha", contact: "(19) 99777-3344", status: "Confirmado" },
    ],
    tasks: [
      { id: 1, title: "Comprar carne", done: false },
      { id: 2, title: "Pegar carvão", done: false },
    ],
    suppliers: [],
    budgetItems: [
      { id: 1, description: "Carnes e frios", value: 700, paid: false },
      { id: 2, description: "Bebidas", value: 300, paid: false },
    ],
  },
];

// ── Colors ─────────────────────────────────────────────────────────────────
const C = {
  purple: "var(--app-purple)", purpleLight: "var(--app-purple-light)",
  orange: "var(--app-orange)", orangeLight: "var(--app-orange-light)",
  bg: "var(--app-bg)", card: "var(--app-card)", border: "var(--app-border)",
  text: "var(--app-text)", muted: "var(--app-muted)",
  confirmed: "var(--app-confirmed)", pending: "var(--app-pending)",
  danger: "var(--app-danger)", dangerBg: "var(--app-danger-bg)",
};

// ── Icons ──────────────────────────────────────────────────────────────────
function IconBack() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>;
}
function IconChevron() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>;
}
function IconTrash({ color = C.danger }: { color?: string }) {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>;
}
function IconPencil({ color = C.purple }: { color?: string }) {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
}
function IconCheck() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>;
}

// ── Shared primitives ──────────────────────────────────────────────────────
function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-stage">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <main className="phone-shell">
        {/* Status bar */}
        <div className="status-bar">
          <span style={{ fontSize: 13, fontWeight: 700, fontFamily: "Outfit", color: C.text }}>9:41</span>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <svg width="16" height="12" viewBox="0 0 16 12" fill={C.text}><rect x="0" y="3" width="3" height="9" rx="1"/><rect x="4.5" y="2" width="3" height="10" rx="1"/><rect x="9" y="0.5" width="3" height="11.5" rx="1"/></svg>
            <svg width="16" height="12" viewBox="0 0 24 24" fill="none" stroke={C.text} strokeWidth="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><circle cx="12" cy="20" r="1" fill={C.text}/></svg>
            <svg width="24" height="12" viewBox="0 0 24 12" fill={C.text}><rect x="0" y="1" width="21" height="10" rx="3" stroke={C.text} strokeWidth="1.5" fill="none"/><rect x="1.5" y="2.5" width="14" height="7" rx="1.5"/><rect x="21.5" y="4" width="2" height="4" rx="1"/></svg>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none" }}>
          {children}
        </div>
        <div style={{ height: 34, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="home-indicator" />
        </div>
      </main>
    </div>
  );
}

function Btn({ label, onClick, variant = "primary", fullWidth = true, small = false, color }: {
  label: string; onClick: () => void; variant?: "primary" | "secondary" | "ghost" | "danger";
  fullWidth?: boolean; small?: boolean; color?: string;
}) {
  const bg =
    variant === "primary" ? (color ? `linear-gradient(135deg,${color},${color}cc)` : "linear-gradient(135deg,#9333ea,#c026d3)")
    : variant === "danger" ? "#fef2f2"
    : variant === "secondary" ? C.purpleLight
    : "transparent";
  const fg = variant === "primary" ? "#fff" : variant === "danger" ? C.danger : C.purple;
  const shadow = variant === "primary" ? `0 4px 16px ${color ? color + "55" : "rgba(147,51,234,0.35)"}` : "none";
  return (
    <button className={`app-button app-button--${variant}`} onClick={onClick} style={{
      width: fullWidth ? "100%" : "auto", padding: small ? "9px 18px" : "14px 24px",
      borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: small ? 13 : 15,
      cursor: "pointer", border: variant === "secondary" ? `1.5px solid ${C.border}` : "none",
      background: bg, color: fg, boxShadow: shadow, transition: "opacity 0.15s",
    }}>{label}</button>
  );
}

function Input({ label, type = "text", placeholder, value, onChange }: {
  label: string; type?: string; placeholder?: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", marginBottom: 5, fontSize: 12, fontWeight: 600, color: C.muted, fontFamily: "Outfit" }}>{label}</label>
      <input className="app-input" type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: "12px 14px", borderRadius: 13, border: `1.5px solid ${C.border}`, background: C.card, fontSize: 14, fontFamily: "Nunito", color: C.text, outline: "none" }} />
    </div>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="app-card" style={{ background: C.card, borderRadius: 20, padding: 16, boxShadow: "0 2px 12px rgba(147,51,234,0.07)", border: `1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  );
}

function NavBar({ tab, setTab, onHome }: { tab: Tab; setTab: (t: Tab) => void; onHome: () => void }) {
  const items: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "home", label: "Início", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
    { key: "events", label: "Eventos", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
    { key: "profile", label: "Perfil", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
  ];
  return (
    <nav className="bottom-nav" aria-label="Navegação principal" style={{ flexShrink: 0, background: C.card, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "10px 0 4px", boxShadow: "0 -4px 20px rgba(147,51,234,0.07)" }}>
      {items.map((item) => (
        <button className={tab === item.key ? "nav-item active" : "nav-item"} key={item.key} onClick={() => { setTab(item.key); if (item.key === "home") onHome(); }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: tab === item.key ? C.purple : C.muted, background: "none", border: "none", cursor: "pointer", fontFamily: "Outfit", fontWeight: 600, fontSize: 11, padding: "4px 20px" }}>
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  );
}

function ScreenHeader({ title, onBack, color = "linear-gradient(135deg,#7e22ce,#a855f7)", children }: {
  title: string; onBack: () => void; color?: string; children?: React.ReactNode;
}) {
  return (
    <header className="screen-header" style={{ background: color, padding: "20px 24px 28px", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
      <button onClick={onBack} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 12, padding: "8px 12px", cursor: "pointer", marginBottom: 14, color: "#fff" }}>
        <IconBack />
      </button>
      <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 24, color: "#fff", margin: 0 }}>{title}</h1>
      {children}
    </header>
  );
}

// ── Confirm delete dialog ──────────────────────────────────────────────────
function ConfirmDelete({ label, onConfirm, onCancel }: { label: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 100, padding: "0 0 40px" }}>
      <div style={{ background: C.card, borderRadius: 24, padding: "24px 24px 8px", width: 340, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🗑️</div>
          <h3 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 18, color: C.text, margin: 0 }}>Excluir?</h3>
          <p style={{ fontFamily: "Nunito", fontSize: 14, color: C.muted, marginTop: 6 }}>"{label}" será removido permanentemente.</p>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn label="Cancelar" onClick={onCancel} variant="secondary" />
          <button onClick={onConfirm} style={{ flex: 1, padding: "14px", background: C.danger, color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Excluir
          </button>
        </div>
        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}

// ── Inline item action row ─────────────────────────────────────────────────
function ItemActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      <button onClick={onEdit} style={{ background: C.purpleLight, border: "none", borderRadius: 9, padding: "6px 8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <IconPencil />
      </button>
      <button onClick={onDelete} style={{ background: C.dangerBg, border: "none", borderRadius: 9, padding: "6px 8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <IconTrash />
      </button>
    </div>
  );
}

function formatDate(d: string) {
  const [y, m, day] = d.split("-");
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return `${day} ${months[parseInt(m) - 1]} ${y}`;
}

// ── SPLASH ─────────────────────────────────────────────────────────────────
function SplashScreen({ go }: { go: () => void }) {
  return (
    <div className="splash-screen" style={{ minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,#7e22ce 0%,#a855f7 45%,#f97316 100%)", padding: 32 }}>
      <div className="splash-kicker">PLANEJE · CELEBRE · LEMBRE</div>
      <div className="splash-logo" style={{ marginBottom: 24, background: "rgba(255,255,255,0.15)", borderRadius: 32, padding: 24, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <ellipse cx="26" cy="28" rx="9" ry="12" fill="#fb923c"/>
          <line x1="26" y1="40" x2="28" y2="52" stroke="#fb923c" strokeWidth="1.5"/>
          <ellipse cx="46" cy="24" rx="9" ry="12" fill="#f0abfc"/>
          <line x1="46" y1="36" x2="44" y2="52" stroke="#f0abfc" strokeWidth="1.5"/>
          <path d="M23 57c7-6 19-6 26 0" stroke="#fde68a" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="17" cy="17" r="2" fill="#fde68a"/>
          <circle cx="55" cy="14" r="2.5" fill="#fff"/>
          <path d="M13 39l4 2-3 3M57 34l-4 3 4 2" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>
      <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 42, color: "#fff", margin: 0, letterSpacing: -1 }}>SuaFesta</h1>
      <p style={{ fontFamily: "Nunito", fontSize: 16, color: "rgba(255,255,255,0.85)", marginTop: 10, marginBottom: 52, textAlign: "center" }}>Tudo para o seu grande dia, em um só lugar.</p>
      <button className="splash-cta" onClick={go} style={{ width: "100%", padding: "17px 24px", borderRadius: 20, background: "#fff", color: C.purple, fontFamily: "Outfit", fontWeight: 800, fontSize: 18, border: "none", cursor: "pointer", boxShadow: "0 8px 32px rgba(0,0,0,0.15)" }}>
        Começar agora <span aria-hidden="true">→</span>
      </button>
      <p className="splash-footnote">Seu evento, do convite ao último detalhe.</p>
    </div>
  );
}

// ── LOGIN ──────────────────────────────────────────────────────────────────
function LoginScreen({ go, goRegister }: { go: (email: string) => void; goRegister: () => void }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Informe um endereço de e-mail válido.");
      return;
    }
    if (pass.length < 8) {
      setError("A senha deve possuir pelo menos 8 caracteres.");
      return;
    }
    setError("");
    go(normalizedEmail);
  };

  return (
    <div style={{ minHeight: "100%", background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(135deg,#7e22ce,#a855f7)", padding: "40px 28px 32px", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>🎉</div>
        <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 28, color: "#fff", margin: 0 }}>Bem-vindo de volta!</h1>
        <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 6 }}>Entre na sua conta para continuar</p>
      </div>
      <div style={{ padding: "32px 24px", flex: 1 }}>
        <Input label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={(v) => { setEmail(v); setError(""); }} />
        <Input label="Senha" type="password" placeholder="Mínimo 8 caracteres" value={pass} onChange={(v) => { setPass(v); setError(""); }} />
        {error && <p role="alert" style={{ color: C.danger, fontFamily: "Nunito", fontSize: 13, margin: "0 0 14px" }}>{error}</p>}
        <Btn label="Entrar" onClick={submit} />
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <span style={{ fontSize: 14, color: C.muted, fontFamily: "Nunito" }}>Não tem conta? </span>
          <span onClick={goRegister} style={{ fontSize: 14, color: C.purple, fontWeight: 700, fontFamily: "Outfit", cursor: "pointer" }}>Criar uma conta</span>
        </div>
        <div style={{ marginTop: 28, padding: 12, borderRadius: 12, background: C.purpleLight, color: C.purple, fontFamily: "Nunito", fontSize: 12, lineHeight: 1.5 }}>
          Acesso demonstrativo para fins acadêmicos. Não há autenticação real nem verificação de senha em servidor.
        </div>
      </div>
    </div>
  );
}

// ── REGISTER ───────────────────────────────────────────────────────────────
function RegisterScreen({ go, goLogin }: { go: (profile: UserProfile) => void; goLogin: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedName) { setError("Informe seu nome completo."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setError("Informe um endereço de e-mail válido."); return; }
    if (pass.length < 8) { setError("A senha deve possuir pelo menos 8 caracteres."); return; }
    setError("");
    go({ name: normalizedName, email: normalizedEmail, phone: "" });
  };

  return (
    <div style={{ minHeight: "100%", background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(135deg,#ea580c,#f97316)", padding: "40px 28px 32px", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>🎊</div>
        <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 28, color: "#fff", margin: 0 }}>Criar conta</h1>
        <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>Comece a organizar seus eventos</p>
      </div>
      <div style={{ padding: "32px 24px", flex: 1 }}>
        <Input label="Nome completo" placeholder="Seu nome" value={name} onChange={(v) => { setName(v); setError(""); }} />
        <Input label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={(v) => { setEmail(v); setError(""); }} />
        <Input label="Senha" type="password" placeholder="Mínimo 8 caracteres" value={pass} onChange={(v) => { setPass(v); setError(""); }} />
        {error && <p role="alert" style={{ color: C.danger, fontFamily: "Nunito", fontSize: 13, margin: "0 0 14px" }}>{error}</p>}
        <div style={{ marginTop: 8 }}><Btn label="Criar conta" onClick={submit} /></div>
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <span style={{ fontSize: 14, color: C.muted, fontFamily: "Nunito" }}>Já tem conta? </span>
          <span onClick={goLogin} style={{ fontSize: 14, color: C.orange, fontWeight: 700, fontFamily: "Outfit", cursor: "pointer" }}>Entrar</span>
        </div>
        <p style={{ marginTop: 24, color: C.muted, fontFamily: "Nunito", fontSize: 11, lineHeight: 1.5, textAlign: "center" }}>
          Cadastro demonstrativo. Os dados do perfil ficam salvos somente neste navegador; nenhuma senha é armazenada.
        </p>
      </div>
    </div>
  );
}

// ── HOME ───────────────────────────────────────────────────────────────────
function HomeScreen({ events, goCreate, goDetails, deleteEvent, tab, setTab }: {
  events: Event[]; goCreate: () => void; goDetails: (e: Event) => void;
  deleteEvent: (id: number) => void; tab: Tab; setTab: (t: Tab) => void;
}) {
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const pendingTasks = events.flatMap((e) => e.tasks).filter((t) => !t.done).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {confirmId !== null && (
        <ConfirmDelete
          label={events.find((e) => e.id === confirmId)?.name ?? ""}
          onConfirm={() => { deleteEvent(confirmId); setConfirmId(null); }}
          onCancel={() => setConfirmId(null)}
        />
      )}
      <div style={{ flex: 1, padding: "20px 20px 0" }}>
        {/* Greeting */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <p style={{ margin: 0, fontSize: 14, color: C.muted, fontFamily: "Nunito" }}>Olá, bem-vindo! 👋</p>
            <h1 style={{ margin: "4px 0 0", fontFamily: "Outfit", fontWeight: 800, fontSize: 26, color: C.text }}>Meus Eventos</h1>
          </div>
          <div style={{ width: 44, height: 44, borderRadius: 16, background: "linear-gradient(135deg,#9333ea,#f97316)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 20 }}>🎉</span>
          </div>
        </div>

        {/* Summary */}
        <div style={{ background: "linear-gradient(135deg,#7e22ce 0%,#a855f7 60%,#fb923c 100%)", borderRadius: 24, padding: "20px 24px", marginBottom: 24, boxShadow: "0 8px 24px rgba(147,51,234,0.3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            {[
              { n: events.length, label: "Eventos" },
              { n: events.flatMap((e) => e.guests).length, label: "Convidados" },
              { n: pendingTasks, label: "Pendentes" },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 28, color: "#fff" }}>{s.n}</div>
                <div style={{ fontFamily: "Nunito", fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Event list */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 17, color: C.text, margin: 0 }}>Próximos eventos</h2>
          <span style={{ fontSize: 13, color: C.purple, fontFamily: "Outfit", fontWeight: 600 }}>{events.length} total</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {events.map((ev) => {
            const pending = ev.tasks.filter((t) => !t.done).length;
            return (
              <Card key={ev.id} style={{ cursor: "pointer" }}>
                <div style={{ display: "flex", gap: 14 }}>
                  <div onClick={() => goDetails(ev)} style={{ width: 50, height: 50, borderRadius: 16, background: "linear-gradient(135deg,#9333ea,#c026d3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 22 }}>🎂</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }} onClick={() => goDetails(ev)}>
                    <h3 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: C.text, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ev.name}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <span style={{ fontSize: 12, color: C.muted, fontFamily: "Nunito" }}>{formatDate(ev.date)} · {ev.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      <span style={{ fontSize: 12, color: C.muted, fontFamily: "Nunito", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ev.location}</span>
                    </div>
                    {pending > 0 && (
                      <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4, background: "#fff7ed", borderRadius: 8, padding: "3px 8px" }}>
                        <span style={{ fontSize: 11, color: C.orange, fontFamily: "Outfit", fontWeight: 600 }}>⚡ {pending} tarefa{pending > 1 ? "s" : ""} pendente{pending > 1 ? "s" : ""}</span>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
                    <button onClick={() => goDetails(ev)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}><IconChevron /></button>
                    <button onClick={() => setConfirmId(ev.id)} style={{ background: C.dangerBg, border: "none", borderRadius: 9, padding: "6px 7px", cursor: "pointer", display: "flex" }}>
                      <IconTrash />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div style={{ marginTop: 20, marginBottom: 20 }}>
          <button onClick={goCreate} style={{ width: "100%", padding: "16px 24px", borderRadius: 20, background: "linear-gradient(135deg,#9333ea,#c026d3)", color: "#fff", fontFamily: "Outfit", fontWeight: 700, fontSize: 16, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 6px 20px rgba(147,51,234,0.35)" }}>
            <span style={{ fontSize: 20 }}>+</span> Novo evento
          </button>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={() => {}} />
    </div>
  );
}

// ── CREATE EVENT ───────────────────────────────────────────────────────────
function CreateEventScreen({ onBack, onCreate }: {
  onBack: () => void;
  onCreate: (e: Omit<Event, "id" | "guests" | "tasks" | "suppliers" | "budgetItems">) => void;
}) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");
  return (
    <div style={{ minHeight: "100%", background: C.bg, display: "flex", flexDirection: "column" }}>
      <ScreenHeader title="Novo evento" onBack={onBack}>
        <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>Preencha os dados do evento</p>
      </ScreenHeader>
      <div style={{ padding: "24px 24px 0", flex: 1 }}>
        <Input label="Nome do evento" placeholder="Ex: Aniversário da Maria" value={name} onChange={setName} />
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Input label="Data" type="date" value={date} onChange={setDate} /></div>
          <div style={{ flex: 1 }}><Input label="Horário" type="time" value={time} onChange={setTime} /></div>
        </div>
        <Input label="Local" placeholder="Endereço ou nome do local" value={location} onChange={setLocation} />
        <Input label="Orçamento (R$)" type="number" placeholder="0,00" value={budget} onChange={(value) => { setBudget(value); setError(""); }} />
        {error && <p role="alert" style={{ color: C.danger, fontFamily: "Nunito", fontSize: 13, margin: "0 0 12px" }}>{error}</p>}
        <div style={{ marginTop: 8 }}>
          <Btn label="Criar evento 🎉" onClick={() => {
            const parsedBudget = budget.trim() ? Number(budget) : 0;
            if (!name.trim()) { setError("Informe o nome do evento."); return; }
            if (!date) { setError("Informe a data do evento."); return; }
            if (!Number.isFinite(parsedBudget) || parsedBudget < 0) { setError("Informe um orçamento válido e não negativo."); return; }
            setError("");
            onCreate({ name: name.trim(), date, time: time || "00:00", location: location.trim() || "A definir", budget: String(parsedBudget) });
          }} />
        </div>
      </div>
    </div>
  );
}

// ── EVENT DETAILS ──────────────────────────────────────────────────────────
function EventDetailsScreen({ event, onBack, goGuests, goTasks, goBudget, goSuppliers, onRename, tab, setTab }: {
  event: Event; onBack: () => void;
  goGuests: () => void; goTasks: () => void; goBudget: () => void; goSuppliers: () => void;
  onRename: (name: string, date: string, time: string, location: string, budget: string) => void;
  tab: Tab; setTab: (t: Tab) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [eName, setEName] = useState(event.name);
  const [eDate, setEDate] = useState(event.date);
  const [eTime, setETime] = useState(event.time);
  const [eLocation, setELocation] = useState(event.location);
  const [eBudget, setEBudget] = useState(event.budget);

  const pendingTasks = event.tasks.filter((t) => !t.done).length;
  const totalBudget = event.budgetItems.reduce((a, b) => a + b.value, 0);
  const paid = event.budgetItems.filter((b) => b.paid).reduce((a, b) => a + b.value, 0);
  const confirmedGuests = event.guests.filter((g) => g.status === "Confirmado").length;

  const sections = [
    { label: "Convidados", icon: "👥", sub: `${event.guests.length} convidados · ${confirmedGuests} confirmados`, onClick: goGuests, color: "#7e22ce" },
    { label: "Tarefas", icon: "✅", sub: `${pendingTasks} pendentes de ${event.tasks.length}`, onClick: goTasks, color: "#0891b2" },
    { label: "Orçamento", icon: "💰", sub: `R$ ${paid.toFixed(0)} pago de R$ ${totalBudget.toFixed(0)}`, onClick: goBudget, color: "#059669" },
    { label: "Fornecedores", icon: "🏢", sub: `${event.suppliers.length} cadastrados`, onClick: goSuppliers, color: "#ea580c" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7e22ce,#a855f7,#f97316)", padding: "20px 24px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <button onClick={onBack} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 12, padding: "8px 12px", cursor: "pointer", color: "#fff" }}>
              <IconBack />
            </button>
            <button onClick={() => { setEditing(true); setEName(event.name); setEDate(event.date); setETime(event.time); setELocation(event.location); setEBudget(event.budget); }}
              style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 12, padding: "8px 12px", cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", gap: 6, fontFamily: "Outfit", fontWeight: 600, fontSize: 13 }}>
              <IconPencil color="#fff" /> Editar
            </button>
          </div>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
          <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 22, color: "#fff", margin: 0 }}>{event.name}</h1>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
            {[{ icon: "📅", text: `${formatDate(event.date)} · ${event.time}` }, { icon: "📍", text: event.location }].map((d) => (
              <div key={d.text} style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "5px 10px" }}>
                <span style={{ fontSize: 12 }}>{d.icon}</span>
                <span style={{ fontSize: 12, color: "#fff", fontFamily: "Nunito", fontWeight: 600 }}>{d.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Edit modal */}
        {editing && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
            <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%", maxHeight: "80vh", overflowY: "auto" }}>
              <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar evento</h2>
              <Input label="Nome do evento" value={eName} onChange={setEName} />
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}><Input label="Data" type="date" value={eDate} onChange={setEDate} /></div>
                <div style={{ flex: 1 }}><Input label="Horário" type="time" value={eTime} onChange={setETime} /></div>
              </div>
              <Input label="Local" value={eLocation} onChange={setELocation} />
              <Input label="Orçamento (R$)" type="number" value={eBudget} onChange={setEBudget} />
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <Btn label="Cancelar" onClick={() => setEditing(false)} variant="secondary" />
                <Btn label="Salvar" onClick={() => { onRename(eName, eDate, eTime, eLocation, eBudget); setEditing(false); }} />
              </div>
            </div>
          </div>
        )}

        <div style={{ padding: "24px 20px" }}>
          {/* Stats */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
            {[
              { label: "Orçamento", value: `R$ ${parseInt(event.budget).toLocaleString("pt-BR")}`, color: "#059669", bg: "#f0fdf4" },
              { label: "Convidados", value: event.guests.length, color: "#7e22ce", bg: "#fdf4ff" },
              { label: "Tarefas", value: `${event.tasks.filter(t => t.done).length}/${event.tasks.length}`, color: "#0891b2", bg: "#f0f9ff" },
            ].map((s) => (
              <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 18, padding: "14px 10px", textAlign: "center" }}>
                <div style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 17, color: s.color }}>{s.value}</div>
                <div style={{ fontFamily: "Nunito", fontSize: 11, color: C.muted, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Sections */}
          <h2 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 17, color: C.text, margin: "0 0 14px" }}>Gerenciar evento</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {sections.map((s) => (
              <Card key={s.label} style={{ cursor: "pointer" }}>
                <div onClick={s.onClick} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 16, background: s.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{s.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: C.text }}>{s.label}</div>
                    <div style={{ fontFamily: "Nunito", fontSize: 12, color: C.muted, marginTop: 2 }}>{s.sub}</div>
                  </div>
                  <IconChevron />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={onBack} />
    </div>
  );
}

// ── GUESTS ─────────────────────────────────────────────────────────────────
function GuestsScreen({ event, onBack, updateGuests, tab, setTab }: {
  event: Event; onBack: () => void; updateGuests: (g: Guest[]) => void; tab: Tab; setTab: (t: Tab) => void;
}) {
  const [guests, setGuests] = useState(event.guests);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newContact, setNewContact] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editContact, setEditContact] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const sync = (updated: Guest[]) => { setGuests(updated); updateGuests(updated); };

  const add = () => {
    if (!newName.trim()) return;
    sync([...guests, { id: Date.now(), name: newName, contact: newContact, status: "Pendente" }]);
    setNewName(""); setNewContact(""); setShowForm(false);
  };

  const remove = (id: number) => { sync(guests.filter((g) => g.id !== id)); setConfirmId(null); };

  const save = () => {
    sync(guests.map((g) => g.id === editId ? { ...g, name: editName, contact: editContact } : g));
    setEditId(null);
  };

  const toggleStatus = (id: number) => {
    sync(guests.map((g) => g.id === id ? { ...g, status: g.status === "Confirmado" ? "Pendente" : "Confirmado" } : g));
  };

  const confirmed = guests.filter((g) => g.status === "Confirmado").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {confirmId !== null && (
        <ConfirmDelete label={guests.find((g) => g.id === confirmId)?.name ?? ""} onConfirm={() => remove(confirmId)} onCancel={() => setConfirmId(null)} />
      )}
      {editId !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%" }}>
            <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar convidado</h2>
            <Input label="Nome" value={editName} onChange={setEditName} />
            <Input label="Contato" value={editContact} onChange={setEditContact} />
            <div style={{ display: "flex", gap: 10 }}>
              <Btn label="Cancelar" onClick={() => setEditId(null)} variant="secondary" />
              <Btn label="Salvar" onClick={save} />
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <ScreenHeader title="Convidados" onBack={onBack}>
          <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>
            {confirmed} confirmados de {guests.length} convidados
          </p>
        </ScreenHeader>

        <div style={{ padding: "24px 20px" }}>
          {showForm && (
            <Card style={{ marginBottom: 16, border: `1.5px solid ${C.purple}` }}>
              <h3 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: C.text, margin: "0 0 12px" }}>Novo convidado</h3>
              <Input label="Nome" placeholder="Nome do convidado" value={newName} onChange={setNewName} />
              <Input label="Contato" placeholder="(11) 99999-9999 ou @instagram" value={newContact} onChange={setNewContact} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="Cancelar" onClick={() => setShowForm(false)} variant="secondary" />
                <Btn label="Adicionar" onClick={add} />
              </div>
            </Card>
          )}
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={{ width: "100%", padding: "14px 20px", borderRadius: 16, border: `2px dashed ${C.border}`, background: C.purpleLight, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: C.purple, cursor: "pointer", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 18 }}>+</span> Adicionar convidado
            </button>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {guests.map((g) => (
              <Card key={g.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#9333ea,#c026d3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: "#fff" }}>{g.name[0]}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>{g.name}</div>
                    {g.contact && <div style={{ fontFamily: "Nunito", fontSize: 12, color: C.muted, marginTop: 1 }}>{g.contact}</div>}
                    <button onClick={() => toggleStatus(g.id)} style={{ marginTop: 5, padding: "3px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "Outfit", fontWeight: 700, fontSize: 11, background: g.status === "Confirmado" ? "#dcfce7" : "#fef9c3", color: g.status === "Confirmado" ? C.confirmed : C.pending }}>
                      {g.status}
                    </button>
                  </div>
                  <ItemActions
                    onEdit={() => { setEditId(g.id); setEditName(g.name); setEditContact(g.contact); }}
                    onDelete={() => setConfirmId(g.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={onBack} />
    </div>
  );
}

// ── TASKS ──────────────────────────────────────────────────────────────────
function TasksScreen({ event, onBack, updateTasks, tab, setTab }: {
  event: Event; onBack: () => void; updateTasks: (t: Task[]) => void; tab: Tab; setTab: (t: Tab) => void;
}) {
  const [tasks, setTasks] = useState(event.tasks);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const sync = (updated: Task[]) => { setTasks(updated); updateTasks(updated); };
  const add = () => { if (!newTask.trim()) return; sync([...tasks, { id: Date.now(), title: newTask, done: false }]); setNewTask(""); setShowForm(false); };
  const remove = (id: number) => { sync(tasks.filter((t) => t.id !== id)); setConfirmId(null); };
  const toggle = (id: number) => sync(tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  const save = () => { sync(tasks.map((t) => t.id === editId ? { ...t, title: editTitle } : t)); setEditId(null); };
  const done = tasks.filter((t) => t.done).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {confirmId !== null && (
        <ConfirmDelete label={tasks.find((t) => t.id === confirmId)?.title ?? ""} onConfirm={() => remove(confirmId)} onCancel={() => setConfirmId(null)} />
      )}
      {editId !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%" }}>
            <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar tarefa</h2>
            <Input label="Título" value={editTitle} onChange={setEditTitle} />
            <div style={{ display: "flex", gap: 10 }}>
              <Btn label="Cancelar" onClick={() => setEditId(null)} variant="secondary" />
              <button onClick={save} style={{ flex: 1, padding: "14px", background: "#0891b2", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <ScreenHeader title="Tarefas" onBack={onBack} color="linear-gradient(135deg,#0891b2,#0e7490)">
          <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>{done} de {tasks.length} concluídas</p>
          {tasks.length > 0 && (
            <div style={{ marginTop: 10, background: "rgba(255,255,255,0.2)", borderRadius: 10, height: 6 }}>
              <div style={{ width: `${(done / tasks.length) * 100}%`, height: "100%", borderRadius: 10, background: "#fff", transition: "width 0.3s" }} />
            </div>
          )}
        </ScreenHeader>

        <div style={{ padding: "24px 20px" }}>
          {showForm && (
            <Card style={{ marginBottom: 16, border: "1.5px solid #0891b2" }}>
              <Input label="Nova tarefa" placeholder="Ex: Contratar DJ" value={newTask} onChange={setNewTask} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="Cancelar" onClick={() => setShowForm(false)} variant="secondary" />
                <button onClick={add} style={{ flex: 1, padding: "13px 0", background: "#0891b2", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
              </div>
            </Card>
          )}
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={{ width: "100%", padding: "14px 20px", borderRadius: 16, border: "2px dashed #bae6fd", background: "#f0f9ff", fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: "#0891b2", cursor: "pointer", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 18 }}>+</span> Nova tarefa
            </button>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tasks.map((t) => (
              <Card key={t.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={() => toggle(t.id)} style={{ width: 26, height: 26, borderRadius: 8, border: `2px solid ${t.done ? "#0891b2" : C.border}`, background: t.done ? "#0891b2" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}>
                    {t.done && <IconCheck />}
                  </button>
                  <span style={{ flex: 1, fontFamily: "Nunito", fontSize: 14, color: t.done ? C.muted : C.text, textDecoration: t.done ? "line-through" : "none" }}>{t.title}</span>
                  <ItemActions onEdit={() => { setEditId(t.id); setEditTitle(t.title); }} onDelete={() => setConfirmId(t.id)} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={onBack} />
    </div>
  );
}

// ── BUDGET ─────────────────────────────────────────────────────────────────
function BudgetScreen({ event, onBack, updateBudgetItems, tab, setTab }: {
  event: Event; onBack: () => void; updateBudgetItems: (items: BudgetItem[]) => void; tab: Tab; setTab: (t: Tab) => void;
}) {
  const [items, setItems] = useState(event.budgetItems);
  const [showForm, setShowForm] = useState(false);
  const [desc, setDesc] = useState("");
  const [val, setVal] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editDesc, setEditDesc] = useState("");
  const [editVal, setEditVal] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const sync = (updated: BudgetItem[]) => { setItems(updated); updateBudgetItems(updated); };
  const add = () => {
    const numericValue = Number(val);
    if (!desc.trim() || !val.trim() || !Number.isFinite(numericValue) || numericValue < 0) return;
    sync([...items, { id: Date.now(), description: desc.trim(), value: numericValue, paid: false }]);
    setDesc(""); setVal(""); setShowForm(false);
  };
  const remove = (id: number) => { sync(items.filter((i) => i.id !== id)); setConfirmId(null); };
  const togglePaid = (id: number) => sync(items.map((i) => i.id === id ? { ...i, paid: !i.paid } : i));
  const save = () => { sync(items.map((i) => i.id === editId ? { ...i, description: editDesc, value: parseFloat(editVal) || i.value } : i)); setEditId(null); };

  const total = items.reduce((a, b) => a + b.value, 0);
  const paid = items.filter((i) => i.paid).reduce((a, b) => a + b.value, 0);
  const budgetLimit = parseFloat(event.budget) || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {confirmId !== null && (
        <ConfirmDelete label={items.find((i) => i.id === confirmId)?.description ?? ""} onConfirm={() => remove(confirmId)} onCancel={() => setConfirmId(null)} />
      )}
      {editId !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%" }}>
            <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar item</h2>
            <Input label="Descrição" value={editDesc} onChange={setEditDesc} />
            <Input label="Valor (R$)" type="number" value={editVal} onChange={setEditVal} />
            <div style={{ display: "flex", gap: 10 }}>
              <Btn label="Cancelar" onClick={() => setEditId(null)} variant="secondary" />
              <button onClick={save} style={{ flex: 1, padding: "14px", background: "#059669", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <ScreenHeader title="Orçamento" onBack={onBack} color="linear-gradient(135deg,#059669,#10b981)">
          <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
            <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 14, padding: "10px 14px", flex: 1 }}>
              <div style={{ fontFamily: "Nunito", fontSize: 11, color: "rgba(255,255,255,0.8)" }}>Total previsto</div>
              <div style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 17, color: "#fff" }}>R$ {total.toFixed(2)}</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 14, padding: "10px 14px", flex: 1 }}>
              <div style={{ fontFamily: "Nunito", fontSize: 11, color: "rgba(255,255,255,0.8)" }}>Já pago</div>
              <div style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 17, color: "#fff" }}>R$ {paid.toFixed(2)}</div>
            </div>
          </div>
          {budgetLimit > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontFamily: "Nunito", fontSize: 11, color: "rgba(255,255,255,0.8)" }}>Limite: R$ {budgetLimit.toFixed(0)}</span>
                <span style={{ fontFamily: "Nunito", fontSize: 11, color: total > budgetLimit ? "#fca5a5" : "rgba(255,255,255,0.8)" }}>
                  {total > budgetLimit ? "⚠ Excedeu!" : `R$ ${(budgetLimit - total).toFixed(0)} restante`}
                </span>
              </div>
              <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, height: 6 }}>
                <div style={{ width: `${Math.min((total / budgetLimit) * 100, 100)}%`, height: "100%", borderRadius: 10, background: total > budgetLimit ? "#fca5a5" : "#fff" }} />
              </div>
            </div>
          )}
        </ScreenHeader>

        <div style={{ padding: "24px 20px" }}>
          {showForm && (
            <Card style={{ marginBottom: 16, border: "1.5px solid #059669" }}>
              <Input label="Descrição" placeholder="Ex: Buffet, Decoração..." value={desc} onChange={setDesc} />
              <Input label="Valor (R$)" type="number" placeholder="0,00" value={val} onChange={setVal} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="Cancelar" onClick={() => setShowForm(false)} variant="secondary" />
                <button onClick={add} style={{ flex: 1, padding: "13px 0", background: "#059669", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
              </div>
            </Card>
          )}
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={{ width: "100%", padding: "14px 20px", borderRadius: 16, border: "2px dashed #a7f3d0", background: "#f0fdf4", fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: "#059669", cursor: "pointer", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 18 }}>+</span> Novo item
            </button>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((item) => (
              <Card key={item.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={() => togglePaid(item.id)} style={{ width: 26, height: 26, borderRadius: 8, border: `2px solid ${item.paid ? "#059669" : C.border}`, background: item.paid ? "#059669" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {item.paid && <IconCheck />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontFamily: "Nunito", fontSize: 14, color: item.paid ? C.muted : C.text, textDecoration: item.paid ? "line-through" : "none" }}>{item.description}</span>
                    <div style={{ fontFamily: "Nunito", fontSize: 11, color: item.paid ? "#059669" : C.orange, marginTop: 2 }}>{item.paid ? "Pago" : "Pendente"}</div>
                  </div>
                  <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: "#059669", marginRight: 6 }}>R$ {item.value.toFixed(2)}</div>
                  <ItemActions onEdit={() => { setEditId(item.id); setEditDesc(item.description); setEditVal(String(item.value)); }} onDelete={() => setConfirmId(item.id)} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={onBack} />
    </div>
  );
}

// ── SUPPLIERS ──────────────────────────────────────────────────────────────
function SuppliersScreen({ event, onBack, updateSuppliers, tab, setTab }: {
  event: Event; onBack: () => void; updateSuppliers: (s: Supplier[]) => void; tab: Tab; setTab: (t: Tab) => void;
}) {
  const [suppliers, setSuppliers] = useState(event.suppliers);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [cat, setCat] = useState("");
  const [contact, setContact] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editCat, setEditCat] = useState("");
  const [editContact, setEditContact] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const sync = (updated: Supplier[]) => { setSuppliers(updated); updateSuppliers(updated); };
  const add = () => { if (!name) return; sync([...suppliers, { id: Date.now(), name, category: cat, contact }]); setName(""); setCat(""); setContact(""); setShowForm(false); };
  const remove = (id: number) => { sync(suppliers.filter((s) => s.id !== id)); setConfirmId(null); };
  const save = () => { sync(suppliers.map((s) => s.id === editId ? { ...s, name: editName, category: editCat, contact: editContact } : s)); setEditId(null); };

  const catIcons: Record<string, string> = { "Alimentação": "🍽️", "Música": "🎵", "Decoração": "🌸", "Fotografia": "📷" };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {confirmId !== null && (
        <ConfirmDelete label={suppliers.find((s) => s.id === confirmId)?.name ?? ""} onConfirm={() => remove(confirmId)} onCancel={() => setConfirmId(null)} />
      )}
      {editId !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%" }}>
            <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar fornecedor</h2>
            <Input label="Nome" value={editName} onChange={setEditName} />
            <Input label="Categoria" value={editCat} onChange={setEditCat} />
            <Input label="Contato" value={editContact} onChange={setEditContact} />
            <div style={{ display: "flex", gap: 10 }}>
              <Btn label="Cancelar" onClick={() => setEditId(null)} variant="secondary" />
              <button onClick={save} style={{ flex: 1, padding: "14px", background: "#ea580c", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <ScreenHeader title="Fornecedores" onBack={onBack} color="linear-gradient(135deg,#ea580c,#f97316)">
          <p style={{ fontFamily: "Nunito", fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>
            {suppliers.length} fornecedor{suppliers.length !== 1 ? "es" : ""} cadastrado{suppliers.length !== 1 ? "s" : ""}
          </p>
        </ScreenHeader>

        <div style={{ padding: "24px 20px" }}>
          {showForm && (
            <Card style={{ marginBottom: 16, border: "1.5px solid #ea580c" }}>
              <Input label="Nome" placeholder="Nome do fornecedor" value={name} onChange={setName} />
              <Input label="Categoria" placeholder="Ex: Buffet, Música, Decoração" value={cat} onChange={setCat} />
              <Input label="Contato" placeholder="Telefone ou e-mail" value={contact} onChange={setContact} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="Cancelar" onClick={() => setShowForm(false)} variant="secondary" />
                <button onClick={add} style={{ flex: 1, padding: "13px 0", background: "#ea580c", color: "#fff", border: "none", borderRadius: 14, fontFamily: "Outfit", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
              </div>
            </Card>
          )}
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={{ width: "100%", padding: "14px 20px", borderRadius: 16, border: "2px dashed #fed7aa", background: "#fff7ed", fontFamily: "Outfit", fontWeight: 700, fontSize: 15, color: "#ea580c", cursor: "pointer", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 18 }}>+</span> Novo fornecedor
            </button>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {suppliers.map((s) => (
              <Card key={s.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 16, background: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                    {catIcons[s.category] ?? "🏢"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>{s.name}</div>
                    {s.category && <div style={{ fontFamily: "Nunito", fontSize: 12, color: "#ea580c", fontWeight: 600, marginTop: 1 }}>{s.category}</div>}
                    {s.contact && <div style={{ fontFamily: "Nunito", fontSize: 12, color: C.muted, marginTop: 1 }}>{s.contact}</div>}
                  </div>
                  <ItemActions
                    onEdit={() => { setEditId(s.id); setEditName(s.name); setEditCat(s.category); setEditContact(s.contact); }}
                    onDelete={() => setConfirmId(s.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={onBack} />
    </div>
  );
}

// ── PROFILE ────────────────────────────────────────────────────────────────
function ProfileScreen({ profile, onSave, notifications, setNotifications, darkMode, setDarkMode, tab, setTab, onLogout }: {
  profile: UserProfile; onSave: (profile: UserProfile) => void;
  notifications: boolean; setNotifications: (value: boolean) => void;
  darkMode: boolean; setDarkMode: (value: boolean) => void;
  tab: Tab; setTab: (tab: Tab) => void; onLogout: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);

  const openEdit = () => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setEditing(true);
  };

  const save = () => {
    if (!name.trim() || !email.trim()) return;
    onSave({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    setEditing(false);
  };

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const Icon = ({ children, color = C.purple, bg = C.purpleLight }: {
    children: React.ReactNode; color?: string; bg?: string;
  }) => (
    <div style={{ width: 40, height: 40, borderRadius: 13, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {children}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {editing && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, width: "100%" }}>
            <div style={{ width: 42, height: 5, borderRadius: 4, background: C.border, margin: "0 auto 20px" }} />
            <h2 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 20px" }}>Editar perfil</h2>
            <Input label="Nome completo" value={name} onChange={setName} />
            <Input label="E-mail" type="email" value={email} onChange={setEmail} />
            <Input label="Telefone" value={phone} onChange={setPhone} />
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <Btn label="Cancelar" onClick={() => setEditing(false)} variant="secondary" />
              <Btn label="Salvar alterações" onClick={save} />
            </div>
          </div>
        </div>
      )}

      {showLogout && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 100, padding: "0 0 40px" }}>
          <div style={{ background: C.card, borderRadius: 24, padding: "24px 24px 20px", width: 340, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <div style={{ width: 48, height: 48, borderRadius: 16, background: C.dangerBg, color: C.danger, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </div>
            <h3 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 18, color: C.text, textAlign: "center", margin: 0 }}>Sair da conta?</h3>
            <p style={{ fontFamily: "Nunito", fontSize: 14, color: C.muted, textAlign: "center", margin: "6px 0 18px" }}>Você precisará entrar novamente para acessar seus eventos.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <Btn label="Cancelar" onClick={() => setShowLogout(false)} variant="secondary" />
              <Btn label="Sair" onClick={onLogout} variant="danger" />
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <div style={{ background: "linear-gradient(135deg,#7e22ce 0%,#a855f7 60%,#f97316 100%)", padding: "22px 22px 30px", borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <div>
              <p style={{ fontFamily: "Nunito", fontSize: 13, color: "rgba(255,255,255,0.75)", margin: 0 }}>Sua conta</p>
              <h1 style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 26, color: "#fff", margin: "2px 0 0" }}>Meu perfil</h1>
            </div>
            <button onClick={openEdit} aria-label="Editar perfil" style={{ width: 42, height: 42, borderRadius: 14, border: "1px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.18)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <IconPencil color="#fff" />
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <div style={{ width: 72, height: 72, borderRadius: 24, background: "#fff", color: C.purple, fontFamily: "Outfit", fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(30,27,75,0.2)" }}>{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "Outfit", fontWeight: 800, fontSize: 19, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{profile.name}</div>
              <div style={{ fontFamily: "Nunito", fontSize: 13, color: "rgba(255,255,255,0.78)", marginTop: 3 }}>{profile.email}</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.18)", borderRadius: 8, padding: "4px 8px", marginTop: 8, fontFamily: "Outfit", fontWeight: 600, fontSize: 11, color: "#fff" }}>
                Conta verificada
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "22px 20px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 16, color: C.text, margin: 0 }}>Minha conta</h2>
            <button onClick={openEdit} style={{ border: "none", background: "transparent", color: C.purple, fontFamily: "Outfit", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Editar dados</button>
          </div>
          <Card style={{ padding: "4px 16px", marginBottom: 22 }}>
            {[
              { label: "Nome", value: profile.name },
              { label: "E-mail", value: profile.email },
              { label: "Telefone", value: profile.phone || "Não informado" },
            ].map((item, index) => (
              <div key={item.label} style={{ padding: "13px 0", borderBottom: index < 2 ? `1px solid ${C.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: "Nunito", fontSize: 13, color: C.muted }}>{item.label}</span>
                <span style={{ fontFamily: "Outfit", fontWeight: 600, fontSize: 13, color: C.text, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.value}</span>
              </div>
            ))}
          </Card>

          <h2 style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 16, color: C.text, margin: "0 0 12px" }}>Preferências</h2>
          <Card style={{ padding: "4px 16px", marginBottom: 22 }}>
            <div style={{ padding: "12px 0", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${C.border}` }}>
              <Icon>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
              </Icon>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>Notificações</div>
                <div style={{ fontFamily: "Nunito", fontSize: 11, color: C.muted, marginTop: 1 }}>Lembretes de tarefas e eventos</div>
              </div>
              <button onClick={() => setNotifications(!notifications)} aria-label="Alternar notificações" style={{ width: 44, height: 25, borderRadius: 20, border: "none", background: notifications ? C.purple : C.border, padding: 3, cursor: "pointer", display: "flex", justifyContent: notifications ? "flex-end" : "flex-start", alignItems: "center", transition: "all 0.2s" }}>
                <span style={{ width: 19, height: 19, borderRadius: "50%", background: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,0.18)" }} />
              </button>
            </div>
            <div style={{ padding: "12px 0", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${C.border}` }}>
              <Icon color={C.orange} bg={C.orangeLight}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
              </Icon>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>Modo escuro</div>
                <div style={{ fontFamily: "Nunito", fontSize: 11, color: C.muted, marginTop: 1 }}>Mais conforto em ambientes com pouca luz</div>
              </div>
              <button onClick={() => setDarkMode(!darkMode)} aria-label="Alternar modo escuro" aria-pressed={darkMode} style={{ width: 44, height: 25, borderRadius: 20, border: "none", background: darkMode ? C.purple : C.border, padding: 3, cursor: "pointer", display: "flex", justifyContent: darkMode ? "flex-end" : "flex-start", alignItems: "center", transition: "all 0.2s" }}>
                <span style={{ width: 19, height: 19, borderRadius: "50%", background: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,0.18)" }} />
              </button>
            </div>
            <button style={{ width: "100%", padding: "12px 0", display: "flex", alignItems: "center", gap: 12, border: "none", borderBottom: `1px solid ${C.border}`, background: "transparent", cursor: "pointer", textAlign: "left" }}>
              <Icon color={C.orange} bg={C.orangeLight}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2-3 4"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              </Icon>
              <span style={{ flex: 1, fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>Central de ajuda</span>
              <IconChevron />
            </button>
            <button style={{ width: "100%", padding: "12px 0", display: "flex", alignItems: "center", gap: 12, border: "none", background: "transparent", cursor: "pointer", textAlign: "left" }}>
              <Icon color="#0891b2" bg="#f0f9ff">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
              </Icon>
              <span style={{ flex: 1, fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: C.text }}>Privacidade e segurança</span>
              <IconChevron />
            </button>
          </Card>

          <button onClick={() => setShowLogout(true)} style={{ width: "100%", padding: "14px 18px", borderRadius: 16, border: `1px solid ${C.dangerBg}`, background: C.dangerBg, color: C.danger, fontFamily: "Outfit", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Sair da conta
          </button>
          <p style={{ textAlign: "center", fontFamily: "Nunito", fontSize: 11, color: C.muted, marginTop: 14 }}>SuaFesta · versão 1.0.0</p>
        </div>
      </div>
      <NavBar tab={tab} setTab={setTab} onHome={() => {}} />
    </div>
  );
}

// ── LOCAL STORAGE ──────────────────────────────────────────────────────────
function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

// ── APP ROOT ───────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [tab, setTab] = useState<Tab>("home");
  const [events, setEvents] = useState<Event[]>(() => readStored<Event[]>("suafesta-events", seedEvents));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() => readStored<UserProfile>("suafesta-profile", { name: "Mariana Souza", email: "mariana@email.com", phone: "(11) 99999-1234" }));
  const [notifications, setNotifications] = useState<boolean>(() => readStored<boolean>("suafesta-notifications", true));
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("suafesta-theme") === "dark"; } catch { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem("suafesta-events", JSON.stringify(events)); } catch (error) { console.error("Não foi possível salvar os eventos:", error); }
  }, [events]);

  useEffect(() => {
    try { localStorage.setItem("suafesta-profile", JSON.stringify(profile)); } catch (error) { console.error("Não foi possível salvar o perfil:", error); }
  }, [profile]);

  useEffect(() => {
    try { localStorage.setItem("suafesta-notifications", JSON.stringify(notifications)); } catch (error) { console.error("Não foi possível salvar as preferências:", error); }
  }, [notifications]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try { localStorage.setItem("suafesta-theme", darkMode ? "dark" : "light"); } catch (error) { console.error("Não foi possível salvar o tema:", error); }
  }, [darkMode]);

  const selectedEvent = events.find((e) => e.id === selectedId) ?? null;

  const goDetails = (ev: Event) => { setSelectedId(ev.id); setScreen("eventDetails"); };
  const goHome = () => { setScreen("home"); setTab("home"); };
  const changeTab = (nextTab: Tab) => {
    setTab(nextTab);
    setScreen(nextTab === "profile" ? "profile" : "home");
  };

  const updateEvent = (updated: Event) => setEvents((evs) => evs.map((e) => e.id === updated.id ? updated : e));
  const deleteEvent = (id: number) => { setEvents((evs) => evs.filter((e) => e.id !== id)); goHome(); };

  if (screen === "splash") return <PhoneShell><SplashScreen go={() => setScreen("login")} /></PhoneShell>;
  if (screen === "login") return <PhoneShell><LoginScreen go={(email) => { setProfile((current) => ({ ...current, email })); setScreen("home"); }} goRegister={() => setScreen("register")} /></PhoneShell>;
  if (screen === "register") return <PhoneShell><RegisterScreen go={(newProfile) => { setProfile(newProfile); setScreen("home"); }} goLogin={() => setScreen("login")} /></PhoneShell>;

  if (screen === "home") return (
    <PhoneShell>
      <HomeScreen events={events} goCreate={() => setScreen("createEvent")} goDetails={goDetails} deleteEvent={deleteEvent} tab={tab} setTab={changeTab} />
    </PhoneShell>
  );

  if (screen === "profile") return (
    <PhoneShell>
      <ProfileScreen
        profile={profile}
        onSave={setProfile}
        notifications={notifications}
        setNotifications={setNotifications}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        tab={tab}
        setTab={changeTab}
        onLogout={() => { setScreen("login"); setTab("home"); }}
      />
    </PhoneShell>
  );

  if (screen === "createEvent") return (
    <PhoneShell>
      <CreateEventScreen onBack={goHome} onCreate={(data) => {
        const newEv: Event = { ...data, id: Date.now(), guests: [], tasks: [], suppliers: [], budgetItems: [] };
        setEvents((prev) => [newEv, ...prev]);
        setSelectedId(newEv.id);
        setScreen("eventDetails");
      }} />
    </PhoneShell>
  );

  if (!selectedEvent) { goHome(); return null; }
  const ev = selectedEvent;

  if (screen === "eventDetails") return (
    <PhoneShell>
      <EventDetailsScreen
        event={ev} onBack={goHome}
        goGuests={() => setScreen("guests")}
        goTasks={() => setScreen("tasks")}
        goBudget={() => setScreen("budget")}
        goSuppliers={() => setScreen("suppliers")}
        onRename={(name, date, time, location, budget) => updateEvent({ ...ev, name, date, time, location, budget })}
        tab={tab} setTab={changeTab}
      />
    </PhoneShell>
  );

  if (screen === "guests") return (
    <PhoneShell>
      <GuestsScreen event={ev} onBack={() => setScreen("eventDetails")} updateGuests={(guests) => updateEvent({ ...ev, guests })} tab={tab} setTab={changeTab} />
    </PhoneShell>
  );

  if (screen === "tasks") return (
    <PhoneShell>
      <TasksScreen event={ev} onBack={() => setScreen("eventDetails")} updateTasks={(tasks) => updateEvent({ ...ev, tasks })} tab={tab} setTab={changeTab} />
    </PhoneShell>
  );

  if (screen === "budget") return (
    <PhoneShell>
      <BudgetScreen event={ev} onBack={() => setScreen("eventDetails")} updateBudgetItems={(budgetItems) => updateEvent({ ...ev, budgetItems })} tab={tab} setTab={changeTab} />
    </PhoneShell>
  );

  if (screen === "suppliers") return (
    <PhoneShell>
      <SuppliersScreen event={ev} onBack={() => setScreen("eventDetails")} updateSuppliers={(suppliers) => updateEvent({ ...ev, suppliers })} tab={tab} setTab={changeTab} />
    </PhoneShell>
  );

  return null;
}
