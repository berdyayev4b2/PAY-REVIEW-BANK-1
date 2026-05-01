import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect, createContext, useContext, type ReactNode } from "react";

// ── Admin Auth ──────────────────────────────────────────────────────────────

const TOKEN_KEY = "payreview_admin_token";

interface AuthCtx {
  token: string | null;
  email: string | null;
  login: (token: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx>({ token: null, email: null, login: () => {}, logout: () => {} });

function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [email, setEmail] = useState<string | null>(null);

  // Verify token on mount
  useEffect(() => {
    if (!token) return;
    fetch("/api/admin/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((d: { ok?: boolean; email?: string; error?: string }) => {
        if (d.ok && d.email) {
          setEmail(d.email);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      });
  }, [token]);

  const login = (t: string, e: string) => {
    localStorage.setItem(TOKEN_KEY, t);
    setToken(t);
    setEmail(e);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setEmail(null);
  };

  return <AuthContext.Provider value={{ token, email, login, logout }}>{children}</AuthContext.Provider>;
}

function useAdminAuth() { return useContext(AuthContext); }

// ── Login Screen ────────────────────────────────────────────────────────────

function LoginScreen() {
  const { login } = useAdminAuth();
  const [emailVal, setEmailVal] = useState("");
  const [passVal, setPassVal] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailVal.trim(), password: passVal }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setError(data.error ?? "Invalid credentials. Please try again.");
        return;
      }
      login(data.token, emailVal.trim().toLowerCase());
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 mb-4">
            <span className="text-2xl">🏦</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Pay Review</h1>
          <p className="text-sm text-muted-foreground font-semibold tracking-widest uppercase">Admin Panel</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">Sign in</h2>
            <p className="text-sm text-muted-foreground">Enter your admin credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Email address
              </label>
              <input
                type="email"
                autoComplete="email"
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                placeholder="admin@example.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={passVal}
                  onChange={(e) => setPassVal(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute inset-y-0 right-0 px-4 text-muted-foreground hover:text-foreground transition-colors text-xs font-semibold"
                >
                  {showPass ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
            >
              {loading ? "Signing in…" : "Sign in to Admin Panel"}
            </button>
          </form>
        </div>

        {/* Sandbox notice */}
        <div className="text-center text-xs text-muted-foreground bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          ⚠️ <strong>Sandbox environment</strong> — All data is simulated. No real transactions occur.
        </div>
      </div>
    </div>
  );
}

const queryClient = new QueryClient();

// ── Types ──────────────────────────────────────────────────────────────────

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
  status: "active" | "frozen" | "pending";
  kycStatus: "verified" | "pending" | "rejected";
  tier: "Standard" | "Gold" | "Platinum";
  joinedAt: string;
}

interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: string;
  amount: number;
  counterparty: string;
  note: string;
  network: string;
  mode: "sandbox";
  status: "simulated";
  createdAt: string;
}

// ── Seed Data ──────────────────────────────────────────────────────────────

const SEED_USERS: User[] = [
  { id: "u1", name: "Alex Johnson", email: "alex@example.com", phone: "+1 555 0101", balance: 52_467_000, status: "active", kycStatus: "verified", tier: "Platinum", joinedAt: "2024-01-15" },
  { id: "u2", name: "Sara Chen", email: "sara@example.com", phone: "+1 555 0102", balance: 18_200_00, status: "active", kycStatus: "verified", tier: "Gold", joinedAt: "2024-02-20" },
  { id: "u3", name: "Daniel Park", email: "daniel@example.com", phone: "+1 555 0103", balance: 5_550_00, status: "frozen", kycStatus: "pending", tier: "Standard", joinedAt: "2024-03-08" },
  { id: "u4", name: "Priya Shah", email: "priya@example.com", phone: "+1 555 0104", balance: 34_000_00, status: "active", kycStatus: "verified", tier: "Gold", joinedAt: "2024-04-01" },
  { id: "u5", name: "Jordan Lee", email: "jordan@example.com", phone: "+1 555 0105", balance: 9_800_00, status: "active", kycStatus: "rejected", tier: "Standard", joinedAt: "2024-05-12" },
];

const SEED_TXNS: Transaction[] = [
  { id: "t1", userId: "u1", userName: "Alex Johnson", type: "send", amount: -125_000, counterparty: "Mark Anderson", note: "Office lease", network: "Bank Transfer", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*4).toISOString() },
  { id: "t2", userId: "u2", userName: "Sara Chen", type: "receive", amount: 250_000, counterparty: "Acme Corp Payroll", note: "Salary deposit", network: "Internal", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*26).toISOString() },
  { id: "t3", userId: "u1", userName: "Alex Johnson", type: "bitcoin", amount: -75_000, counterparty: "Bitcoin Network", note: "BTC 0.00074", network: "Crypto", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*50).toISOString() },
  { id: "t4", userId: "u4", userName: "Priya Shah", type: "topup", amount: 100_000, counterparty: "Stripe Deposit", note: "Card deposit", network: "Stripe", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*72).toISOString() },
  { id: "t5", userId: "u5", userName: "Jordan Lee", type: "send", amount: -42_75, counterparty: "Emma Wilson", note: "Dinner split", network: "PayPal", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*96).toISOString() },
  { id: "t6", userId: "u3", userName: "Daniel Park", type: "bill", amount: -5_000, counterparty: "Verizon Wireless", note: "Mobile bill", network: "Bills", mode: "sandbox", status: "simulated", createdAt: new Date(Date.now() - 1000*3600*120).toISOString() },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtCents(cents: number): string {
  const abs = Math.abs(cents);
  const str = (abs / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${cents < 0 ? "-" : ""}$${str}`;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function Badge({ label, variant }: { label: string; variant: "green" | "yellow" | "red" | "blue" | "gray" }) {
  const cls = {
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    yellow: "bg-amber-50 text-amber-700 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    gray: "bg-gray-50 text-gray-700 ring-gray-200",
  }[variant];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ring-1 ring-inset ${cls}`}>{label}</span>;
}

function SandboxBanner() {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-700 text-xs font-bold tracking-wide">
      <span>⚠</span>
      <span>SANDBOX MODE — All data is simulated. No real money or transactions.</span>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────

const NAV = [
  { path: "/", label: "Dashboard", icon: "⊞" },
  { path: "/users", label: "Users", icon: "👥" },
  { path: "/transactions", label: "Transactions", icon: "💳" },
  { path: "/sandbox", label: "Sandbox Credits", icon: "🧪" },
  { path: "/notifications", label: "Notifications", icon: "🔔" },
  { path: "/logs", label: "Audit Logs", icon: "📋" },
];

function Sidebar() {
  const [location] = useLocation();
  const { email, logout } = useAdminAuth();
  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 bg-sidebar flex flex-col">
      <div className="px-5 py-6 border-b border-sidebar-border">
        <div className="text-sidebar-primary text-lg font-bold tracking-wide">PAY REVIEW</div>
        <div className="text-xs text-amber-400 font-semibold mt-0.5 tracking-widest">ADMIN PANEL</div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map((n) => (
          <Link
            key={n.path}
            href={n.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              location === n.path
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <span className="text-base">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-sidebar-border space-y-3">
        {email && (
          <div className="px-1">
            <div className="text-xs text-sidebar-foreground/60 font-medium truncate">{email}</div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-red-400 transition-colors"
        >
          <span>🚪</span>
          Sign out
        </button>
        <div className="text-xs text-sidebar-foreground/30 px-1">Pay Review Banking v1.0.0</div>
      </div>
    </aside>
  );
}

// ── Pages ──────────────────────────────────────────────────────────────────

function StatCard({ title, value, sub, color }: { title: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5 flex flex-col gap-1">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{title}</div>
      <div className={`text-3xl font-bold ${color ?? "text-foreground"}`}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Dashboard() {
  const totalBalance = SEED_USERS.reduce((s, u) => s + u.balance, 0);
  const activeUsers = SEED_USERS.filter((u) => u.status === "active").length;
  const verifiedKYC = SEED_USERS.filter((u) => u.kycStatus === "verified").length;
  const totalTxns = SEED_TXNS.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of Pay Review Banking platform</p>
      </div>
      <SandboxBanner />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={String(SEED_USERS.length)} sub={`${activeUsers} active`} color="text-primary" />
        <StatCard title="Total Balance" value={fmtCents(totalBalance)} sub="Across all accounts" color="text-emerald-600" />
        <StatCard title="Transactions" value={String(totalTxns)} sub="All time (simulated)" />
        <StatCard title="KYC Verified" value={`${verifiedKYC}/${SEED_USERS.length}`} sub="Identity verified" color="text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h2 className="font-bold text-foreground mb-3">Recent Users</h2>
          <div className="space-y-2">
            {SEED_USERS.slice(0, 4).map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <div className="text-sm font-medium text-foreground">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </div>
                <Badge label={u.status} variant={u.status === "active" ? "green" : u.status === "frozen" ? "red" : "yellow"} />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h2 className="font-bold text-foreground mb-3">Recent Transactions</h2>
          <div className="space-y-2">
            {SEED_TXNS.slice(0, 4).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <div className="text-sm font-medium text-foreground">{t.counterparty}</div>
                  <div className="text-xs text-muted-foreground">{t.userName} • {t.network}</div>
                </div>
                <span className={`text-sm font-bold ${t.amount > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {fmtCents(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Users() {
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState("");

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    setUsers((prev) => prev.map((u) =>
      u.id === id ? { ...u, status: u.status === "active" ? "frozen" : "active" } : u
    ));
  };

  const saveBalance = (id: string) => {
    const cents = Math.round(parseFloat(editBalance) * 100);
    if (!isNaN(cents)) {
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, balance: cents } : u));
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage all Pay Review users</p>
        </div>
        <SandboxBanner />
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search users…"
        className="w-full max-w-xs px-4 py-2 rounded-lg border border-border bg-card text-sm"
      />
      <div className="bg-card border border-card-border rounded-xl overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wide">
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Balance (Sandbox)</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">KYC</th>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </td>
                <td className="px-4 py-3">
                  {editing === u.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        defaultValue={(u.balance / 100).toFixed(2)}
                        onChange={(e) => setEditBalance(e.target.value)}
                        className="w-28 px-2 py-1 border border-primary rounded text-sm"
                        autoFocus
                      />
                      <button onClick={() => saveBalance(u.id)} className="text-xs bg-primary text-white px-2 py-1 rounded">Save</button>
                      <button onClick={() => setEditing(null)} className="text-xs text-muted-foreground">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium">{fmtCents(u.balance)}</span>
                      <button onClick={() => { setEditing(u.id); setEditBalance((u.balance/100).toFixed(2)); }} className="text-xs text-primary hover:underline">Edit</button>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge label={u.status} variant={u.status === "active" ? "green" : u.status === "frozen" ? "red" : "yellow"} />
                </td>
                <td className="px-4 py-3">
                  <Badge label={u.kycStatus} variant={u.kycStatus === "verified" ? "green" : u.kycStatus === "pending" ? "yellow" : "red"} />
                </td>
                <td className="px-4 py-3">
                  <Badge label={u.tier} variant={u.tier === "Platinum" ? "blue" : u.tier === "Gold" ? "yellow" : "gray"} />
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{u.joinedAt}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleStatus(u.id)}
                    className={`text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                      u.status === "active"
                        ? "border-red-200 text-red-600 hover:bg-red-50"
                        : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                    }`}
                  >
                    {u.status === "active" ? "Freeze" : "Unfreeze"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Transactions() {
  const [search, setSearch] = useState("");
  const filtered = SEED_TXNS.filter((t) =>
    t.userName.toLowerCase().includes(search.toLowerCase()) ||
    t.counterparty.toLowerCase().includes(search.toLowerCase()) ||
    t.type.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-sm text-muted-foreground mt-1">All simulated transactions</p>
        </div>
        <SandboxBanner />
      </div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search transactions…"
        className="w-full max-w-xs px-4 py-2 rounded-lg border border-border bg-card text-sm"
      />
      <div className="bg-card border border-card-border rounded-xl overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wide">
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Counterparty</th>
              <th className="px-4 py-3 text-left">Network</th>
              <th className="px-4 py-3 text-left">Mode</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                <td className="px-4 py-3 font-medium text-foreground">{t.userName}</td>
                <td className="px-4 py-3">
                  <Badge
                    label={t.type}
                    variant={t.type === "receive" || t.type === "topup" ? "green" : t.type === "send" ? "blue" : t.type === "bitcoin" ? "yellow" : "gray"}
                  />
                </td>
                <td className={`px-4 py-3 font-bold font-mono ${t.amount > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {fmtCents(t.amount)}
                </td>
                <td className="px-4 py-3 text-foreground">{t.counterparty}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.network}</td>
                <td className="px-4 py-3"><Badge label="SANDBOX" variant="yellow" /></td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{fmtDate(t.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SandboxCredits() {
  const [log, setLog] = useState<{ time: string; user: string; amount: number; note: string; clients: number }[]>([]);
  const [userId, setUserId] = useState("u1");
  const [amount, setAmount] = useState("1000");
  const [note, setNote] = useState("Admin sandbox credit");
  const [txType, setTxType] = useState<"credit" | "debit">("credit");
  const [loading, setLoading] = useState(false);
  const [wsClients, setWsClients] = useState<number | null>(null);

  // Poll connected WS clients
  React.useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch("/api/events/status");
        if (res.ok) {
          const data = await res.json() as { clientCount: number };
          setWsClients(data.clientCount);
        }
      } catch { /* ignore */ }
    };
    poll();
    const id = setInterval(poll, 3000);
    return () => clearInterval(id);
  }, []);

  const trigger = async () => {
    const user = SEED_USERS.find((u) => u.id === userId);
    const cents = Math.round(parseFloat(amount) * 100);
    setLoading(true);
    try {
      const res = await fetch("/api/events/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: txType,
          amount: cents,
          counterparty: user?.name ?? "Unknown",
          network: "Admin Panel",
        }),
      });
      const data = await res.json() as { ok?: boolean; clientCount?: number };
      const entry = {
        time: new Date().toISOString(),
        user: user?.name ?? "Unknown",
        amount: cents,
        note,
        clients: data.clientCount ?? 0,
      };
      setLog((prev) => [entry, ...prev]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Sandbox Credits</h1>
          <p className="text-sm text-muted-foreground mt-1">Trigger real-time WebSocket events to connected mobile clients</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-semibold ${wsClients !== null && wsClients > 0 ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-gray-200 bg-gray-50 text-gray-500"}`}>
          <span className={`w-2 h-2 rounded-full ${wsClients !== null && wsClients > 0 ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
          {wsClients === null ? "Checking…" : `${wsClients} mobile client${wsClients !== 1 ? "s" : ""} connected`}
        </div>
      </div>
      <SandboxBanner />

      <div className="bg-card border border-card-border rounded-xl p-6 max-w-lg space-y-4">
        <h2 className="font-bold text-foreground">Trigger Event Broadcast</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Event Type</label>
            <div className="mt-1 flex rounded-lg border border-border overflow-hidden">
              {(["credit", "debit"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTxType(t)}
                  className={`flex-1 py-2 text-sm font-semibold transition-colors ${txType === t ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}
                >
                  {t === "credit" ? "💰 Credit" : "💸 Debit"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">User</label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-card text-sm"
            >
              {SEED_USERS.map((u) => (
                <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Amount (USD)</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              min="1"
              placeholder="1000.00"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-card text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">Note</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Admin sandbox credit"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-card text-sm"
            />
          </div>
          <button
            onClick={trigger}
            disabled={loading}
            className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Broadcasting…" : `Broadcast ${txType === "credit" ? "Credit" : "Debit"} to All Clients`}
          </button>
        </div>
        <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 space-y-1">
          <div className="font-bold">Payload sent to mobile app via WebSocket:</div>
          <pre className="font-mono">{`{
  "type": "${txType}",
  "amount": ${Math.round(parseFloat(amount || "0") * 100)},
  "counterparty": "${SEED_USERS.find((u) => u.id === userId)?.name}",
  "network": "Admin Panel",
  "mode": "sandbox",
  "status": "simulated"
}`}</pre>
        </div>
      </div>

      {log.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border font-semibold text-sm flex items-center justify-between">
            <span>Broadcast Log (this session)</span>
            <Badge label={`${log.length} sent`} variant="green" />
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wide">
                <th className="px-4 py-2 text-left">User</th>
                <th className="px-4 py-2 text-left">Type</th>
                <th className="px-4 py-2 text-left">Amount</th>
                <th className="px-4 py-2 text-left">Clients Reached</th>
                <th className="px-4 py-2 text-left">Time</th>
              </tr>
            </thead>
            <tbody>
              {log.map((entry, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 font-medium">{entry.user}</td>
                  <td className="px-4 py-2"><Badge label="SANDBOX" variant="yellow" /></td>
                  <td className="px-4 py-2 text-emerald-600 font-bold font-mono">{fmtCents(entry.amount)}</td>
                  <td className="px-4 py-2 text-center font-bold text-primary">{entry.clients}</td>
                  <td className="px-4 py-2 text-muted-foreground text-xs">{fmtDate(entry.time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const alerts = [
    { id: 1, type: "credit", title: "Sandbox Credit Triggered", body: "Admin triggered $1,000.00 credit for Alex Johnson", time: new Date(Date.now() - 60000*5).toISOString() },
    { id: 2, type: "kyc", title: "KYC Submitted", body: "Daniel Park submitted KYC documents for review", time: new Date(Date.now() - 60000*32).toISOString() },
    { id: 3, type: "freeze", title: "Account Frozen", body: "Account for Daniel Park has been frozen by admin", time: new Date(Date.now() - 60000*90).toISOString() },
    { id: 4, type: "tx", title: "Large Transaction Alert", body: "Alex Johnson sent $1,250.00 via Bank Transfer (sandbox)", time: new Date(Date.now() - 60000*240).toISOString() },
    { id: 5, type: "system", title: "System Health OK", body: "All services operational. API latency: 42ms", time: new Date(Date.now() - 60000*480).toISOString() },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notification Center</h1>
        <p className="text-sm text-muted-foreground mt-1">System alerts and account activity</p>
      </div>
      <div className="space-y-3">
        {alerts.map((a) => (
          <div key={a.id} className="bg-card border border-card-border rounded-xl p-4 flex gap-4 items-start">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
              a.type === "credit" ? "bg-emerald-100" : a.type === "freeze" ? "bg-red-100" : a.type === "system" ? "bg-blue-100" : "bg-amber-100"
            }`}>
              {a.type === "credit" ? "💰" : a.type === "freeze" ? "🔒" : a.type === "system" ? "⚙️" : "🔔"}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-foreground">{a.title}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{a.body}</div>
              <div className="text-xs text-muted-foreground mt-1">{fmtDate(a.time)}</div>
            </div>
            <Badge label={a.type === "system" ? "system" : "alert"} variant={a.type === "system" ? "blue" : "yellow"} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Logs() {
  const logs = [
    { id: 1, actor: "Admin", action: "FREEZE_ACCOUNT", target: "daniel@example.com", ip: "192.168.1.1", time: new Date(Date.now() - 60000*90).toISOString() },
    { id: 2, actor: "Admin", action: "EDIT_BALANCE", target: "sara@example.com", ip: "192.168.1.1", time: new Date(Date.now() - 60000*120).toISOString() },
    { id: 3, actor: "System", action: "SANDBOX_CREDIT", target: "alex@example.com", ip: "internal", time: new Date(Date.now() - 60000*5).toISOString() },
    { id: 4, actor: "System", action: "KYC_REVIEW", target: "daniel@example.com", ip: "internal", time: new Date(Date.now() - 60000*32).toISOString() },
    { id: 5, actor: "Admin", action: "VIEW_USERS", target: "all", ip: "192.168.1.1", time: new Date(Date.now() - 60000*300).toISOString() },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Immutable record of all admin actions</p>
      </div>
      <SandboxBanner />
      <div className="bg-card border border-card-border rounded-xl overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wide">
              <th className="px-4 py-3 text-left">Actor</th>
              <th className="px-4 py-3 text-left">Action</th>
              <th className="px-4 py-3 text-left">Target</th>
              <th className="px-4 py-3 text-left">IP Address</th>
              <th className="px-4 py-3 text-left">Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/40 font-mono text-xs">
                <td className="px-4 py-3 font-semibold text-foreground font-sans">{l.actor}</td>
                <td className="px-4 py-3 text-primary font-bold">{l.action}</td>
                <td className="px-4 py-3 text-muted-foreground">{l.target}</td>
                <td className="px-4 py-3 text-muted-foreground">{l.ip}</td>
                <td className="px-4 py-3 text-muted-foreground">{fmtDate(l.time)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Layout ─────────────────────────────────────────────────────────────────

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/users" component={Users} />
        <Route path="/transactions" component={Transactions} />
        <Route path="/sandbox" component={SandboxCredits} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/logs" component={Logs} />
        <Route>
          <div className="flex items-center justify-center h-40">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">404</div>
              <div className="text-muted-foreground">Page not found</div>
            </div>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}

function AuthGate() {
  const { token } = useAdminAuth();
  if (!token) return <LoginScreen />;
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Router />
    </WouterRouter>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </QueryClientProvider>
  );
}
