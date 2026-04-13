import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const ACCOUNTS = [
  { key: "roth", label: "Roth IRA", color: "#00E5A0" },
  { key: "k401", label: "401(k)", color: "#3B9EFF" },
  { key: "hysa", label: "HYSA", color: "#FFD23F" },
  { key: "crypto", label: "Crypto", color: "#FF6B35" },
  { key: "brokerage", label: "Brokerage", color: "#E879F9" },
];

const STORAGE_KEY = "nwt_snapshots";

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const fmtShort = (n) => {
  if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
  if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(0) + "K";
  return "$" + n.toFixed(0);
};

const today = () => new Date().toISOString().slice(0, 10);

export default function App() {
  const [snapshots, setSnapshots] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [balances, setBalances] = useState({ roth: "", k401: "", hysa: "", crypto: "", brokerage: "" });
  const [date, setDate] = useState(today());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
  }, [snapshots]);

  const totalNow = snapshots.length > 0
    ? ACCOUNTS.reduce((s, a) => s + (snapshots[snapshots.length - 1][a.key] || 0), 0)
    : 0;

  const prevTotal = snapshots.length > 1
    ? ACCOUNTS.reduce((s, a) => s + (snapshots[snapshots.length - 2][a.key] || 0), 0)
    : null;

  const delta = prevTotal !== null ? totalNow - prevTotal : null;

  const save = () => {
    const vals = {};
    ACCOUNTS.forEach(a => { vals[a.key] = parseFloat(balances[a.key]) || 0; });
    const snap = { id: Date.now(), date, ...vals };
    setSnapshots(prev => [...prev, snap].sort((a, b) => a.date.localeCompare(b.date)));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const del = (id) => setSnapshots(prev => prev.filter(s => s.id !== id));

  const chartData = snapshots.map(s => {
    const row = { date: s.date.slice(5) };
    ACCOUNTS.forEach(a => { row[a.key] = s[a.key] || 0; });
    row.total = ACCOUNTS.reduce((sum, a) => sum + (s[a.key] || 0), 0);
    return row;
  });

  const inputValid = ACCOUNTS.some(a => parseFloat(balances[a.key]) > 0);

  return (
    <div style={{ background: "#0A0E1A", minHeight: "100vh", padding: "24px 16px", fontFamily: "'Syne', sans-serif", color: "#E2E8F0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Syne:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0A0E1A; } ::-webkit-scrollbar-thumb { background: #2D3748; border-radius: 3px; }
        .snap-row:hover { background: #1a2235 !important; }
        .del-btn { opacity: 0; transition: opacity 0.15s; }
        .snap-row:hover .del-btn { opacity: 1; }
        @media (max-width: 600px) { .del-btn { opacity: 1 !important; } }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, margin: "0 0 4px", color: "#F8FAFC", letterSpacing: "-0.3px" }}>Net Worth Tracker</h1>
          <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>Log your actual balances and watch the chart grow.</p>
        </div>

        {/* Net Worth Hero */}
        <div style={{ background: "#111827", borderRadius: 16, padding: "28px 24px", marginBottom: 20, border: "1px solid #1E293B" }}>
          <div style={{ fontSize: 13, color: "#64748B", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Total Net Worth</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 44, fontWeight: 600, color: "#F8FAFC", letterSpacing: "-1px" }}>
            {fmt(totalNow)}
          </div>
          {delta !== null && (
            <div style={{ marginTop: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: delta >= 0 ? "#00E5A0" : "#FF6B6B" }}>
              {delta >= 0 ? "▲" : "▼"} {fmt(Math.abs(delta))} since last snapshot
            </div>
          )}
          {snapshots.length === 0 && (
            <div style={{ marginTop: 8, fontSize: 13, color: "#475569" }}>Add your first snapshot below to get started.</div>
          )}
          {snapshots.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: 20 }}>
              {ACCOUNTS.map(a => {
                const v = snapshots[snapshots.length - 1][a.key] || 0;
                return (
                  <div key={a.key}>
                    <div style={{ fontSize: 11, color: a.color, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 2 }}>{a.label}</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 16, color: "#CBD5E1" }}>{fmt(v)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Entry Form */}
        <div style={{ background: "#111827", borderRadius: 16, padding: "24px", marginBottom: 20, border: "1px solid #1E293B" }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, margin: "0 0 16px", color: "#F8FAFC" }}>Log Snapshot</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 16 }}>
            {ACCOUNTS.map(a => (
              <div key={a.key}>
                <label style={{ fontSize: 12, fontWeight: 600, color: a.color, letterSpacing: "0.05em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>{a.label}</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#64748B", fontFamily: "'JetBrains Mono', monospace", fontSize: 14 }}>$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={balances[a.key]}
                    onChange={e => setBalances(p => ({ ...p, [a.key]: e.target.value }))}
                    style={{ width: "100%", background: "#0A0E1A", border: "1px solid #1E293B", borderRadius: 8, padding: "10px 12px 10px 26px", color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace", fontSize: 14, outline: "none" }}
                    onFocus={e => { e.target.style.borderColor = a.color; }}
                    onBlur={e => { e.target.style.borderColor = "#1E293B"; }}
                  />
                </div>
              </div>
            ))}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.05em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                style={{ width: "100%", background: "#0A0E1A", border: "1px solid #1E293B", borderRadius: 8, padding: "10px 12px", color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace", fontSize: 14, outline: "none", colorScheme: "dark" }}
              />
            </div>
          </div>
          <button
            onClick={save}
            disabled={!inputValid}
            style={{ background: saved ? "#00E5A0" : inputValid ? "#3B9EFF" : "#1E293B", color: saved ? "#0A0E1A" : inputValid ? "#fff" : "#475569", border: "none", borderRadius: 8, padding: "12px 28px", fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 14, cursor: inputValid ? "pointer" : "not-allowed", transition: "all 0.2s" }}
          >
            {saved ? "✓ Saved!" : "Save Snapshot"}
          </button>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div style={{ background: "#111827", borderRadius: 16, padding: "24px", marginBottom: 20, border: "1px solid #1E293B" }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, margin: "0 0 20px", color: "#F8FAFC" }}>Net Worth Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" tick={{ fill: "#64748B", fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }} axisLine={{ stroke: "#1E293B" }} tickLine={false} />
                <YAxis tickFormatter={fmtShort} tick={{ fill: "#64748B", fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }} axisLine={false} tickLine={false} width={58} />
                <Tooltip
                  contentStyle={{ background: "#0A0E1A", border: "1px solid #1E293B", borderRadius: 10, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}
                  labelStyle={{ color: "#94A3B8", marginBottom: 6 }}
                  formatter={(v, name) => [fmt(v), ACCOUNTS.find(a => a.key === name)?.label || "Total"]}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontFamily: "'Syne', sans-serif", fontSize: 12, paddingTop: 16 }}
                  formatter={(v) => ACCOUNTS.find(a => a.key === v)?.label || v} />
                {ACCOUNTS.map(a => (
                  <Line key={a.key} type="monotone" dataKey={a.key} stroke={a.color} strokeWidth={2} dot={{ r: 3, fill: a.color }} activeDot={{ r: 5 }} />
                ))}
                <Line type="monotone" dataKey="total" stroke="#FFFFFF" strokeWidth={2.5} strokeDasharray="5 3" dot={false}
                  name="total" legendType="none" />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 8, fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ display: "inline-block", width: 20, height: 2, borderTop: "2px dashed #FFFFFF", verticalAlign: "middle" }}></span>
              <span>Dashed white = total net worth</span>
            </div>
          </div>
        )}

        {/* History */}
        {snapshots.length > 0 && (
          <div style={{ background: "#111827", borderRadius: 16, padding: "24px", border: "1px solid #1E293B" }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, margin: "0 0 16px", color: "#F8FAFC" }}>Snapshot History</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {[...snapshots].reverse().map((s) => {
                const tot = ACCOUNTS.reduce((sum, a) => sum + (s[a.key] || 0), 0);
                return (
                  <div key={s.id} className="snap-row" style={{ display: "flex", alignItems: "center", padding: "12px 10px", borderRadius: 8, gap: 12, transition: "background 0.15s" }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#64748B", minWidth: 90 }}>{s.date}</div>
                    <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
                      {ACCOUNTS.map(a => (
                        <span key={a.key} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                          <span style={{ color: a.color }}>{a.label.split(" ")[0]}</span>
                          <span style={{ color: "#94A3B8" }}> {fmtShort(s[a.key] || 0)}</span>
                        </span>
                      ))}
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: "#F8FAFC", fontWeight: 600, minWidth: 80, textAlign: "right" }}>{fmtShort(tot)}</div>
                    <button
                      className="del-btn"
                      onClick={() => del(s.id)}
                      style={{ background: "transparent", border: "1px solid #374151", borderRadius: 6, color: "#EF4444", padding: "4px 8px", fontSize: 11, cursor: "pointer", fontFamily: "'Syne', sans-serif" }}
                    >
                      del
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
