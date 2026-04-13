import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from "recharts";

const C = {
  bg: "#07090F", card: "#0C1323", cardHover: "#101829",
  border: "#172240", borderLight: "#1E2E50",
  blue: "#4080F5", blueDim: "#1A3060", blueGlow: "#4080F520",
  green: "#10C97A", greenDim: "#0A3D28",
  amber: "#F5A623", red: "#E84040", purple: "#8B5CF6",
  text: "#D8E6FF", sub: "#5A739A", muted: "#1E2D45", mutedText: "#3A4F72",
};

const store = {
  async get(k) { try { const r = await window.storage.get(k); return r ? JSON.parse(r.value) : null; } catch { return null; } },
  async set(k, v) { try { await window.storage.set(k, JSON.stringify(v)); } catch {} }
};

const uid = () => Math.random().toString(36).slice(2, 11);
const fmt = ts => new Date(ts).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtT = ts => new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const today = () => fmt(Date.now());

async function generateAIReview(businessName, rating, mood) {
  const moodMap = { great: "bahut acha", okay: "theek thak", average: "average", disappointed: "thoda nirash" };
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{
        role: "user",
        content: `Write a genuine customer review for "${businessName}". Rating: ${rating}/5 stars. Customer felt: ${moodMap[mood] || mood}. Write in natural Hinglish (Hindi+English mix) like a real Indian customer. 2-3 sentences only. Sound honest and personal. Only write the review text, nothing else.`
      }]
    })
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

function Stars({ v = 0, size = 18, interactive, onChange }) {
  const [h, setH] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n}
          onMouseEnter={() => interactive && setH(n)}
          onMouseLeave={() => interactive && setH(0)}
          onClick={() => interactive && onChange?.(n)}
          style={{
            fontSize: size, lineHeight: 1, cursor: interactive ? "pointer" : "default",
            color: n <= (h || v) ? C.amber : C.muted,
            transition: "all 0.12s", transform: interactive && n <= h ? "scale(1.25)" : "scale(1)",
            display: "inline-block"
          }}>★</span>
      ))}
    </div>
  );
}

const Chip = ({ children, color = "blue" }) => {
  const clrs = { blue: [C.blueDim, C.blue], green: [C.greenDim, C.green], red: ["#3D0A0A", C.red], amber: ["#3D2A00", C.amber], gray: [C.muted, C.sub] };
  const [bg, text] = clrs[color] || clrs.gray;
  return <span style={{ background: bg, color: text, fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 20 }}>{children}</span>;
};

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{
    background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
    padding: "1.25rem", cursor: onClick ? "pointer" : "default",
    transition: "border-color 0.15s, background 0.15s",
    ...(onClick ? { ":hover": { borderColor: C.borderLight } } : {}), ...style
  }}
    onMouseEnter={e => onClick && (e.currentTarget.style.borderColor = C.borderLight)}
    onMouseLeave={e => onClick && (e.currentTarget.style.borderColor = C.border)}
  >{children}</div>
);

const StatCard = ({ label, value, accent, icon }) => (
  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1rem", flex: 1, minWidth: 0 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <p style={{ fontSize: 11, color: C.sub, margin: "0 0 10px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
      {icon && <span style={{ fontSize: 18 }}>{icon}</span>}
    </div>
    <p style={{ fontSize: 28, fontWeight: 600, margin: 0, color: accent || C.text }}>{value}</p>
  </div>
);

const Input = ({ label, value, onChange, placeholder, type = "text", hint, error, multiline }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 500, color: C.sub, display: "block", marginBottom: 6, letterSpacing: "0.03em" }}>{label}</label>}
    {multiline
      ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
        style={{ width: "100%", boxSizing: "border-box", background: C.bg, border: `1px solid ${error ? C.red : C.border}`, borderRadius: 10, padding: "10px 14px", color: C.text, fontSize: 14, fontFamily: "inherit", resize: "vertical", outline: "none" }} />
      : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", boxSizing: "border-box", background: C.bg, border: `1px solid ${error ? C.red : C.border}`, borderRadius: 10, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none" }} />
    }
    {hint && <p style={{ fontSize: 11, color: C.mutedText, margin: "5px 0 0" }}>{hint}</p>}
    {error && <p style={{ fontSize: 11, color: C.red, margin: "5px 0 0" }}>{error}</p>}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, full, style = {} }) => {
  const variants = {
    primary: { background: C.blue, color: "#fff", border: "none" },
    ghost: { background: "transparent", color: C.sub, border: `1px solid ${C.border}` },
    danger: { background: "transparent", color: C.red, border: `1px solid #3D0A0A` },
    green: { background: C.green, color: "#fff", border: "none" },
  };
  const sizes = { sm: { padding: "6px 14px", fontSize: 12 }, md: { padding: "9px 18px", fontSize: 13 }, lg: { padding: "12px 24px", fontSize: 15 } };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...variants[variant], ...sizes[size], borderRadius: 10, fontWeight: 500,
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
      width: full ? "100%" : undefined, transition: "all 0.15s", fontFamily: "inherit", ...style
    }}>{children}</button>
  );
};

const BackBtn = ({ onClick }) => (
  <button onClick={onClick} style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 10, padding: "7px 14px", color: C.sub, fontSize: 13, cursor: "pointer", marginBottom: 20, display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
    ← Wapas
  </button>
);

// ───────────────────────── Admin Login ─────────────────────────
function AdminLogin({ onLogin }) {
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  const login = () => {
    if (pass === "admin@123") onLogin();
    else { setErr("Galat password! Use: admin@123"); }
  };

  return (
    <div style={{ minHeight: 500, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, background: C.blueDim,
            border: `1px solid ${C.blue}40`, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 30, margin: "0 auto 18px"
          }}>⭐</div>
          <h1 style={{ color: C.text, fontSize: 24, fontWeight: 600, margin: "0 0 8px" }}>ReviewPro</h1>
          <p style={{ color: C.sub, fontSize: 14, margin: 0 }}>Admin panel mein login karein</p>
        </div>
        <Card>
          <Input label="ADMIN PASSWORD" value={pass} onChange={v => { setPass(v); setErr(""); }} placeholder="Password likhein..." type="password" error={err} />
          <Btn full onClick={login} size="lg" style={{ marginTop: 8 }}>Login Karein →</Btn>
          <p style={{ textAlign: "center", color: C.mutedText, fontSize: 11, margin: "14px 0 0" }}>Demo: admin@123</p>
        </Card>
      </div>
    </div>
  );
}

// ───────────────────────── Add / Edit User ─────────────────────────
function UserForm({ initial, onSave, onBack }) {
  const blank = { ownerName: "", businessName: "", phone: "", googleMapsLink: "" };
  const [form, setForm] = useState(initial || blank);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.ownerName.trim()) e.ownerName = "Zaruri hai";
    if (!form.businessName.trim()) e.businessName = "Zaruri hai";
    if (!form.googleMapsLink.trim()) e.googleMapsLink = "Zaruri hai";
    setErrors(e);
    return !Object.keys(e).length;
  };

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "0 0 40px" }}>
      <BackBtn onClick={onBack} />
      <h1 style={{ color: C.text, fontSize: 20, fontWeight: 600, margin: "0 0 4px" }}>{initial ? "User Edit Karein" : "Naya User Banayein"}</h1>
      <p style={{ color: C.sub, fontSize: 14, margin: "0 0 24px" }}>User ki details aur Google Maps link daalein</p>
      <Card>
        <Input label="MALIK KA NAAM" value={form.ownerName} onChange={v => { set("ownerName", v); setErrors(e => ({ ...e, ownerName: "" })); }} placeholder="Rahul Sharma" error={errors.ownerName} />
        <Input label="BUSINESS KA NAAM" value={form.businessName} onChange={v => { set("businessName", v); setErrors(e => ({ ...e, businessName: "" })); }} placeholder="Sharma Electronics" error={errors.businessName} />
        <Input label="PHONE (OPTIONAL)" value={form.phone} onChange={v => set("phone", v)} placeholder="+91 98765 43210" type="tel" />
        <Input label="GOOGLE MAPS REVIEW LINK" value={form.googleMapsLink} onChange={v => { set("googleMapsLink", v); setErrors(e => ({ ...e, googleMapsLink: "" })); }} placeholder="https://maps.google.com/..." hint="Google Maps → apni shop → Share → Copy link" error={errors.googleMapsLink} />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn variant="ghost" onClick={onBack} full>Raddkar Dein</Btn>
          <Btn onClick={() => validate() && onSave(form)} full size="md">{initial ? "Changes Save Karein ✓" : "User Banayein & QR Generate Karein →"}</Btn>
        </div>
      </Card>
    </div>
  );
}

// ───────────────────────── Admin Dashboard ─────────────────────────
function AdminDashboard({ users, reviews, onAdd, onEdit, onDelete, onToggle, onDetail, onDashboard, onLogout }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const shown = users.filter(u => {
    const q = search.toLowerCase();
    const match = u.businessName.toLowerCase().includes(q) || u.ownerName.toLowerCase().includes(q);
    if (filter === "active") return match && u.active !== false;
    if (filter === "inactive") return match && u.active === false;
    return match;
  });

  const avgAll = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";
  const todayCount = reviews.filter(r => fmt(r.timestamp) === today()).length;

  const userAvg = u => {
    const ur = reviews.filter(r => r.userId === u.id);
    return ur.length ? (ur.reduce((s, r) => s + r.rating, 0) / ur.length).toFixed(1) : null;
  };
  const userCount = u => reviews.filter(r => r.userId === u.id).length;

  return (
    <div style={{ padding: "0 0 48px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0 22px", borderBottom: `1px solid ${C.border}`, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: C.blueDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: `1px solid ${C.blue}30` }}>⭐</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: C.text }}>ReviewPro</h1>
            <p style={{ margin: 0, fontSize: 11, color: C.sub }}>Admin Dashboard</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn onClick={onAdd}>+ User Add Karein</Btn>
          <Btn variant="ghost" onClick={onLogout}>Logout</Btn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <StatCard label="Kul Users" value={users.length} icon="👥" />
        <StatCard label="Active Users" value={users.filter(u => u.active !== false).length} accent={C.green} icon="✅" />
        <StatCard label="Kul Reviews" value={reviews.length} accent={C.blue} icon="💬" />
        <StatCard label="Aaj ke Reviews" value={todayCount} accent={C.amber} icon="📅" />
        <StatCard label="Avg Rating" value={avgAll !== "—" ? avgAll + " ⭐" : "—"} accent={C.amber} icon="🌟" />
      </div>

      {/* Search & Filter */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  User ya business dhundhein..."
          style={{ flex: 1, minWidth: 200, background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "9px 14px", color: C.text, fontSize: 13, fontFamily: "inherit", outline: "none" }} />
        {["all", "active", "inactive"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? C.blueDim : "transparent",
            border: `1px solid ${filter === f ? C.blue : C.border}`,
            borderRadius: 10, padding: "8px 16px", fontSize: 12, fontWeight: 500,
            color: filter === f ? C.blue : C.sub, cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize"
          }}>{f === "all" ? "Sab" : f === "active" ? "Active" : "Inactive"}</button>
        ))}
      </div>

      {/* Delete Confirm */}
      {confirmDelete && (
        <div style={{ background: "#1A0A0A", border: `1px solid ${C.red}50`, borderRadius: 14, padding: "1rem 1.25rem", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ margin: 0, color: C.red, fontSize: 14 }}>⚠️ <strong>{confirmDelete.businessName}</strong> ko delete karna chahte hain? Sab reviews bhi delete ho jayenge.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>Roko</Btn>
            <Btn size="sm" style={{ background: C.red, color: "#fff", border: "none" }} onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}>Haan, Delete Karo</Btn>
          </div>
        </div>
      )}

      {/* User Cards */}
      <h2 style={{ fontSize: 14, fontWeight: 500, color: C.sub, margin: "0 0 14px", letterSpacing: "0.03em" }}>USERS ({shown.length})</h2>

      {shown.length === 0 ? (
        <div style={{ border: `1px dashed ${C.border}`, borderRadius: 14, padding: "60px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 40, margin: "0 0 12px" }}>👤</p>
          <p style={{ color: C.sub, margin: "0 0 16px" }}>{search ? "Koi result nahi mila" : "Abhi koi user nahi hai"}</p>
          {!search && <Btn onClick={onAdd}>Pehla User Banayein</Btn>}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
          {shown.map(u => {
            const avg = userAvg(u);
            const cnt = userCount(u);
            const active = u.active !== false;
            return (
              <div key={u.id} style={{
                background: C.card, border: `1px solid ${active ? C.border : C.muted}`,
                borderRadius: 14, padding: "1.1rem", opacity: active ? 1 : 0.6,
                transition: "all 0.15s"
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 12, background: C.blueDim,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18, color: C.blue, fontWeight: 600, border: `1px solid ${C.blue}30`
                    }}>{u.businessName[0].toUpperCase()}</div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: C.text }}>{u.businessName}</p>
                      <p style={{ margin: 0, fontSize: 12, color: C.sub }}>{u.ownerName}</p>
                    </div>
                  </div>
                  <Chip color={active ? "green" : "gray"}>{active ? "Active" : "Inactive"}</Chip>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, padding: "8px 0", borderTop: `1px solid ${C.muted}`, borderBottom: `1px solid ${C.muted}` }}>
                  <Stars v={avg ? Math.round(avg) : 0} size={13} />
                  <span style={{ fontSize: 12, color: C.sub }}>{avg ? `${avg} avg` : "Koi review nahi"}</span>
                  <Chip color="blue">{cnt} reviews</Chip>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => onDetail(u)} style={{ flex: 1, background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 0", fontSize: 11, color: C.sub, cursor: "pointer", fontFamily: "inherit" }}>QR / Info</button>
                  <button onClick={() => onDashboard(u)} style={{ flex: 1, background: C.blueDim, border: `1px solid ${C.blue}40`, borderRadius: 8, padding: "6px 0", fontSize: 11, color: C.blue, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Dashboard</button>
                  <button onClick={() => onEdit(u)} style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px", fontSize: 11, color: C.sub, cursor: "pointer", fontFamily: "inherit" }}>✏️</button>
                  <button onClick={() => onToggle(u.id)} style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px", fontSize: 11, color: active ? C.amber : C.green, cursor: "pointer", fontFamily: "inherit" }}>{active ? "⏸" : "▶"}</button>
                  <button onClick={() => setConfirmDelete(u)} style={{ background: "transparent", border: `1px solid #3D0A0A`, borderRadius: 8, padding: "6px 10px", fontSize: 11, color: C.red, cursor: "pointer", fontFamily: "inherit" }}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ───────────────────────── User Detail (QR) ─────────────────────────
function UserDetail({ user, reviews, onBack, onDashboard, onCustomerPreview }) {
  if (!user) return null;
  const cnt = reviews.length;
  const avg = cnt ? (reviews.reduce((s, r) => s + r.rating, 0) / cnt).toFixed(1) : null;
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=4080F5&bgcolor=0C1323&data=${encodeURIComponent(`ReviewPro|${user.id}|${user.businessName}`)}`;

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 0 48px" }}>
      <BackBtn onClick={onBack} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 52, height: 52, borderRadius: 16, background: C.blueDim, border: `1px solid ${C.blue}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: C.blue, fontWeight: 700 }}>{user.businessName[0]}</div>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.text }}>{user.businessName}</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.sub }}>{user.ownerName}{user.phone ? ` • ${user.phone}` : ""}</p>
        </div>
        <div style={{ marginLeft: "auto" }}><Chip color={user.active !== false ? "green" : "gray"}>{user.active !== false ? "Active" : "Inactive"}</Chip></div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <StatCard label="Kul Reviews" value={cnt} />
        <StatCard label="Avg Rating" value={avg ? `${avg} ⭐` : "—"} accent={C.amber} />
        <StatCard label="Aaj ke" value={reviews.filter(r => fmt(r.timestamp) === today()).length} accent={C.green} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <Card style={{ textAlign: "center" }}>
          <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>CUSTOMER QR CODE</p>
          <div style={{ background: C.bg, borderRadius: 12, padding: 12, display: "inline-block", marginBottom: 14, border: `1px solid ${C.border}` }}>
            <img src={qr} alt="QR" style={{ width: 160, height: 160, display: "block", borderRadius: 8 }} />
          </div>
          <p style={{ fontSize: 11, color: C.mutedText, margin: "0 0 14px" }}>Print karke counter pe lagayein</p>
          <Btn full variant="green" onClick={onCustomerPreview}>📱 Customer Page Dekhein</Btn>
        </Card>

        <Card>
          <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>BUSINESS INFO</p>
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 11, color: C.mutedText, margin: "0 0 4px" }}>Google Maps Link</p>
            <a href={user.googleMapsLink} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: C.blue, wordBreak: "break-all", background: C.bg, display: "block", padding: "8px 10px", borderRadius: 8, textDecoration: "none", border: `1px solid ${C.border}` }}>
              🔗 {user.googleMapsLink.length > 40 ? user.googleMapsLink.slice(0, 40) + "..." : user.googleMapsLink}
            </a>
          </div>
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 11, color: C.mutedText, margin: "0 0 4px" }}>User ID</p>
            <code style={{ fontSize: 11, padding: "5px 10px", background: C.bg, borderRadius: 8, display: "block", color: C.sub, border: `1px solid ${C.border}` }}>{user.id}</code>
          </div>
          <p style={{ fontSize: 11, color: C.mutedText, margin: "0 0 4px" }}>Banaya gaya</p>
          <p style={{ fontSize: 13, color: C.text, margin: 0 }}>{fmt(user.createdAt)}</p>
        </Card>
      </div>

      <Btn full variant="ghost" onClick={onDashboard} style={{ padding: "14px" }}>📊 Full Review Dashboard Dekhein →</Btn>
    </div>
  );
}

// ───────────────────────── User Dashboard ─────────────────────────
function UserDashboard({ user, reviews, onBack }) {
  if (!user) return null;
  const cnt = reviews.length;
  const avg = cnt ? (reviews.reduce((s, r) => s + r.rating, 0) / cnt).toFixed(1) : 0;
  const todayR = reviews.filter(r => fmt(r.timestamp) === today());

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString("en-IN", { weekday: "short" });
    const dateStr = fmt(d.getTime());
    return { label, count: reviews.filter(r => fmt(r.timestamp) === dateStr).length };
  });

  const dist = [5, 4, 3, 2, 1].map(s => ({
    star: s,
    count: reviews.filter(r => r.rating === s).length,
    pct: cnt ? Math.round(reviews.filter(r => r.rating === s).length / cnt * 100) : 0
  }));

  return (
    <div style={{ padding: "0 0 48px" }}>
      <BackBtn onClick={onBack} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div style={{ width: 50, height: 50, borderRadius: 15, background: C.blueDim, border: `1px solid ${C.blue}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: C.blue, fontWeight: 700 }}>{user.businessName[0]}</div>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.text }}>{user.businessName}</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.sub }}>Review Dashboard • {user.ownerName}</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        <StatCard label="Kul Reviews" value={cnt} icon="💬" />
        <StatCard label="Avg Rating" value={cnt ? avg + " ⭐" : "—"} accent={C.amber} icon="🌟" />
        <StatCard label="Aaj ke Reviews" value={todayR.length} accent={C.green} icon="📅" />
        <StatCard label="5 Star Reviews" value={dist[0].count} accent={C.amber} icon="⭐" />
      </div>

      <Card style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>PICHHLE 7 DIN KE REVIEWS</p>
        {cnt === 0
          ? <p style={{ color: C.mutedText, fontSize: 13, textAlign: "center", padding: "32px 0" }}>Abhi koi review nahi aaya</p>
          : <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={last7} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.sub }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: C.mutedText }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 12, color: C.text }} formatter={v => [v + " reviews", ""]} labelStyle={{ color: C.sub }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {last7.map((e, i) => <Cell key={i} fill={e.count > 0 ? C.blue : C.muted} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <Card>
          <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>RATING BREAKDOWN</p>
          {dist.map(({ star, count, pct }) => (
            <div key={star} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: C.sub, minWidth: 22 }}>{star}★</span>
              <div style={{ flex: 1, height: 6, background: C.muted, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: pct + "%", height: "100%", background: C.amber, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 11, color: C.mutedText, minWidth: 24, textAlign: "right" }}>{count}</span>
            </div>
          ))}
        </Card>

        <Card>
          <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>AAJ KE REVIEWS ({todayR.length})</p>
          {todayR.length === 0
            ? <p style={{ color: C.mutedText, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Aaj koi review nahi</p>
            : <div style={{ maxHeight: 200, overflowY: "auto" }}>
              {todayR.slice().reverse().map(r => (
                <div key={r.id} style={{ borderBottom: `1px solid ${C.muted}`, paddingBottom: 10, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Stars v={r.rating} size={12} />
                    <span style={{ fontSize: 11, color: C.mutedText }}>{fmtT(r.timestamp)}</span>
                  </div>
                  <p style={{ margin: "5px 0 0", fontSize: 12, color: C.sub, lineHeight: 1.4 }}>{r.comment || <em style={{ color: C.mutedText }}>Koi tippani nahi</em>}</p>
                </div>
              ))}
            </div>
          }
        </Card>
      </div>

      <Card>
        <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 16px", letterSpacing: "0.04em" }}>SAB REVIEWS ({cnt})</p>
        {cnt === 0
          ? <p style={{ color: C.mutedText, fontSize: 13, textAlign: "center", padding: "32px 0" }}>Abhi koi review nahi aaya</p>
          : reviews.slice().reverse().map(r => (
            <div key={r.id} style={{ display: "flex", gap: 12, borderBottom: `1px solid ${C.muted}`, padding: "12px 0" }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: C.blueDim, border: `1px solid ${C.blue}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color: C.blue, fontWeight: 600, flexShrink: 0 }}>
                {r.customerName ? r.customerName[0].toUpperCase() : "?"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{r.customerName || "Anonymous"}</span>
                    <div style={{ marginTop: 2 }}><Stars v={r.rating} size={12} /></div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p style={{ fontSize: 11, color: C.mutedText, margin: 0 }}>{fmt(r.timestamp)}</p>
                    <p style={{ fontSize: 11, color: C.mutedText, margin: 0 }}>{fmtT(r.timestamp)}</p>
                  </div>
                </div>
                {r.comment && <p style={{ margin: "6px 0 0", fontSize: 13, color: C.sub, lineHeight: 1.5 }}>{r.comment}</p>}
                {r.aiGenerated && <span style={{ fontSize: 10, color: C.purple, marginTop: 4, display: "block" }}>✨ AI se generate hua</span>}
              </div>
            </div>
          ))
        }
      </Card>
    </div>
  );
}

// ───────────────────────── Customer Review Page ─────────────────────────
const MOODS = [
  { id: "great", emoji: "🤩", label: "Bahut Acha" },
  { id: "okay", emoji: "😊", label: "Theek Tha" },
  { id: "average", emoji: "😐", label: "Average" },
  { id: "disappointed", emoji: "😞", label: "Nirash" },
];

function CustomerReview({ user, onSubmit, onBack }) {
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [mood, setMood] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [aiError, setAiError] = useState("");

  if (!user) return null;

  const handleAI = async () => {
    if (!rating || !mood) { setAiError("Pehle rating aur mood chunein!"); return; }
    setAiError("");
    setAiLoading(true);
    try {
      const text = await generateAIReview(user.businessName, rating, mood);
      setComment(text);
    } catch { setAiError("AI abhi available nahi hai, khud likhein."); }
    setAiLoading(false);
  };

  const handleSubmit = async () => {
    if (!rating) return;
    await onSubmit({ rating, customerName: name.trim() || "Anonymous", comment: comment.trim(), aiGenerated: false });
    setSubmitted(true);
  };

  if (submitted) return (
    <div style={{ minHeight: 500, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
        <h1 style={{ color: C.text, fontSize: 24, fontWeight: 600, margin: "0 0 10px" }}>Shukriya!</h1>
        <p style={{ color: C.sub, fontSize: 15, margin: "0 0 28px" }}>Aapka review {user.businessName} ko mil gaya!</p>
        <Card style={{ marginBottom: 16 }}>
          <p style={{ color: C.sub, fontSize: 13, margin: "0 0 12px" }}>Google Maps pe bhi review dein?</p>
          <a href={user.googleMapsLink} target="_blank" rel="noreferrer" style={{
            display: "block", background: "#4285F4", color: "#fff", textDecoration: "none",
            borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 500
          }}>🗺 Google Maps pe Review Dein</a>
        </Card>
        <Btn variant="ghost" onClick={onBack}>← Wapas Jayein</Btn>
      </div>
    </div>
  );

  const ratingLabels = ["", "Bahut Bura 😤", "Theek Nahi 😕", "Chalega 😐", "Acha Laga 😊", "Zabardast! 🤩"];

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", padding: "24px 16px 56px" }}>
      {/* Business Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{
          width: 72, height: 72, borderRadius: 22, background: C.blueDim,
          border: `2px solid ${C.blue}50`, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 32, color: C.blue, fontWeight: 700, margin: "0 auto 14px"
        }}>{user.businessName[0]}</div>
        <h1 style={{ color: C.text, fontSize: 22, fontWeight: 600, margin: "0 0 4px" }}>{user.businessName}</h1>
        <p style={{ color: C.sub, fontSize: 13, margin: 0 }}>Apna anubhav share karein</p>
      </div>

      {/* Rating */}
      <Card style={{ marginBottom: 14, textAlign: "center" }}>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 18px", fontWeight: 500 }}>Aapka anubhav kaisa raha?</p>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
          <Stars v={rating} size={48} interactive onChange={setRating} />
        </div>
        {rating > 0 && <p style={{ color: C.amber, fontSize: 14, fontWeight: 500, margin: 0 }}>{ratingLabels[rating]}</p>}
      </Card>

      {/* Mood Selection */}
      <Card style={{ marginBottom: 14 }}>
        <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: "0 0 14px", letterSpacing: "0.04em" }}>AAPKA MOOD KYA THA?</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {MOODS.map(m => (
            <button key={m.id} onClick={() => setMood(m.id)} style={{
              background: mood === m.id ? C.blueDim : "transparent",
              border: `1px solid ${mood === m.id ? C.blue : C.border}`,
              borderRadius: 10, padding: "10px 8px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8, fontFamily: "inherit",
              transition: "all 0.15s"
            }}>
              <span style={{ fontSize: 20 }}>{m.emoji}</span>
              <span style={{ fontSize: 12, color: mood === m.id ? C.blue : C.sub, fontWeight: mood === m.id ? 500 : 400 }}>{m.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Review Text with AI */}
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <p style={{ fontSize: 12, color: C.sub, fontWeight: 500, margin: 0, letterSpacing: "0.04em" }}>AAPKI TIPPANI</p>
          <button onClick={handleAI} disabled={aiLoading || !rating || !mood} style={{
            background: C.blueDim, border: `1px solid ${C.blue}50`, borderRadius: 8,
            padding: "5px 12px", fontSize: 11, color: C.blue, cursor: "pointer",
            fontFamily: "inherit", fontWeight: 500, opacity: (!rating || !mood) ? 0.4 : 1,
            display: "flex", alignItems: "center", gap: 5
          }}>
            {aiLoading ? "⏳ Likh raha hoon..." : "✨ AI se Likhwao"}
          </button>
        </div>
        {aiError && <p style={{ color: C.red, fontSize: 11, margin: "0 0 8px" }}>{aiError}</p>}
        <textarea value={comment} onChange={e => setComment(e.target.value)}
          placeholder="Apna anubhav likhein... ya upar AI button dabayen!"
          rows={4}
          style={{
            width: "100%", boxSizing: "border-box", background: C.bg, border: `1px solid ${C.border}`,
            borderRadius: 10, padding: "10px 14px", color: C.text, fontSize: 14,
            fontFamily: "inherit", resize: "vertical", outline: "none", lineHeight: 1.6
          }} />
        {aiLoading && <p style={{ fontSize: 11, color: C.purple, margin: "8px 0 0" }}>✨ AI aapke liye review likh raha hai...</p>}
      </Card>

      {/* Name */}
      <Card style={{ marginBottom: 20 }}>
        <Input label="AAPKA NAAM (OPTIONAL)" value={name} onChange={setName} placeholder="Apna naam likhein..." />
      </Card>

      {/* Submit */}
      <button onClick={handleSubmit} disabled={!rating} style={{
        width: "100%", background: rating ? C.green : C.muted,
        color: rating ? "#fff" : C.mutedText, border: "none",
        borderRadius: 14, padding: "15px", fontSize: 16, fontWeight: 600,
        cursor: rating ? "pointer" : "not-allowed", fontFamily: "inherit",
        transition: "all 0.2s", marginBottom: 14
      }}>Review Submit Karein ⭐</button>

      {user.googleMapsLink && (
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 12, color: C.mutedText, margin: "0 0 6px" }}>Google Maps pe bhi review dena chahte hain?</p>
          <a href={user.googleMapsLink} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#4285F4", textDecoration: "none" }}>🗺 Google Maps kholen →</a>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Main App ─────────────────────────
export default function App() {
  const [page, setPage] = useState("login");
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [current, setCurrent] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setUsers(await store.get("rp_users") || []);
      setReviews(await store.get("rp_reviews") || []);
      setLoading(false);
    })();
  }, []);

  const saveUsers = async u => { setUsers(u); await store.set("rp_users", u); };
  const saveReviews = async r => { setReviews(r); await store.set("rp_reviews", r); };

  const go = (p, u = current) => { setCurrent(u); setPage(p); };

  const uReviews = reviews.filter(r => r.userId === current?.id);

  if (loading) return (
    <div style={{ background: C.bg, minHeight: 400, display: "flex", alignItems: "center", justifyContent: "center", color: C.sub, fontSize: 13 }}>Loading...</div>
  );

  return (
    <div style={{ background: C.bg, minHeight: 500, padding: "0 16px" }}>
      {page === "login" && <AdminLogin onLogin={() => go("dashboard")} />}

      {page === "dashboard" && (
        <AdminDashboard
          users={users} reviews={reviews}
          onAdd={() => { setEditUser(null); go("user-form"); }}
          onEdit={u => { setEditUser(u); setCurrent(u); setPage("user-form"); }}
          onDelete={async id => { await saveUsers(users.filter(u => u.id !== id)); await saveReviews(reviews.filter(r => r.userId !== id)); }}
          onToggle={async id => { await saveUsers(users.map(u => u.id === id ? { ...u, active: u.active === false ? true : false } : u)); }}
          onDetail={u => go("user-detail", u)}
          onDashboard={u => go("user-dashboard", u)}
          onLogout={() => go("login")}
        />
      )}

      {page === "user-form" && (
        <UserForm
          initial={editUser}
          onSave={async form => {
            if (editUser) {
              await saveUsers(users.map(u => u.id === editUser.id ? { ...u, ...form } : u));
            } else {
              await saveUsers([...users, { ...form, id: uid(), createdAt: Date.now(), active: true }]);
            }
            setEditUser(null);
            go("dashboard");
          }}
          onBack={() => { setEditUser(null); go("dashboard"); }}
        />
      )}

      {page === "user-detail" && (
        <UserDetail
          user={current} reviews={uReviews}
          onBack={() => go("dashboard")}
          onDashboard={() => go("user-dashboard")}
          onCustomerPreview={() => go("customer")}
        />
      )}

      {page === "user-dashboard" && (
        <UserDashboard user={current} reviews={uReviews} onBack={() => go("dashboard")} />
      )}

      {page === "customer" && (
        <CustomerReview
          user={current}
          onSubmit={async rev => {
            await saveReviews([...reviews, { ...rev, id: uid(), userId: current?.id, timestamp: Date.now() }]);
            go("user-dashboard");
          }}
          onBack={() => go("user-detail")}
        />
      )}
    </div>
  );
}
