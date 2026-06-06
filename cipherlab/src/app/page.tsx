"use client";

import Link from "next/link";
import {
  Activity,
  ShieldCheck,
  Network,
  Lock,
  Unlock,
  FlaskConical,
  ChevronRight,
  Wallet,
  Wifi,
  WifiOff,
} from "lucide-react";
import { usePathFHE } from "@/context/CipherLabContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
} from "recharts";

// ──────────────────────────────────────────────────────────────────────────────
// Recharts: Sparkline dataset (last 7 days processed tests)
// ──────────────────────────────────────────────────────────────────────────────

const SPARKLINE_DATA = [
  { day: "Mon", tests: 4 },
  { day: "Tue", tests: 7 },
  { day: "Wed", tests: 5 },
  { day: "Thu", tests: 9 },
  { day: "Fri", tests: 6 },
  { day: "Sat", tests: 3 },
  { day: "Sun", tests: 8 },
];

// ──────────────────────────────────────────────────────────────────────────────
// Triage badge helper
// ──────────────────────────────────────────────────────────────────────────────

function TriageBadge({ status }: { status: string }) {
  if (status === "encrypted") {
    return (
      <Badge
        className="gap-1.5 font-medium tracking-wide"
        style={{
          background: "#e2e8f0",
          color: "#64748b",
          border: "1px solid #cbd5e1",
        }}
      >
        <Lock size={11} strokeWidth={2.5} />
        Encrypted
      </Badge>
    );
  }
  if (status === "critical") {
    return (
      <Badge
        className="gap-1.5 font-semibold tracking-wide animate-pulse"
        style={{
          background: "#fef2f2",
          color: "#dc2626",
          border: "1px solid #fca5a5",
        }}
      >
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-red-500"
          aria-hidden="true"
        />
        Critical Alert
      </Badge>
    );
  }
  return (
    <Badge
      className="gap-1.5 font-medium tracking-wide"
      style={{
        background: "#f0fdf4",
        color: "#16a34a",
        border: "1px solid #86efac",
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full bg-green-500"
        aria-hidden="true"
      />
      Normal
    </Badge>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Dashboard Page
// ──────────────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const {
    patients,
    permitGenerated,
    isGeneratingPermit,
    account,
    connectWallet,
    generatePermit,
  } = usePathFHE();

  const processedCount = patients.filter((p) => p.status === "Submitted").length;
  const criticalCount = patients.filter((p) => p.testValue > p.threshold).length;
  const normalCount = processedCount - criticalCount;

  const chartData = [
    { name: "Critical", value: criticalCount },
    { name: "Normal", value: normalCount },
  ];
  const COLORS = ["#ef4444", "#22c55e"]; // Red, Green

  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header
        className="border-b border-slate-200 bg-white sticky top-0 z-30"
        style={{ boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.05)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Wordmark */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center h-9 w-9 rounded-lg"
              style={{ background: "linear-gradient(135deg,#1e40af,#3b82f6)" }}
            >
              <FlaskConical size={18} className="text-white" strokeWidth={2} />
            </div>
            <div>
              <span className="text-slate-900 font-bold text-lg tracking-tight leading-none">
                PathFHE
              </span>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5 tracking-widest uppercase">
                Analytics
              </p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex items-center gap-2">
            {/* Wallet Connect Button */}
            {account ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono text-emerald-700 max-w-[100px] truncate hidden sm:inline">
                  {account}
                </span>
              </div>
            ) : (
              <Button
                id="connect-wallet-btn"
                variant="outline"
                size="sm"
                onClick={connectWallet}
                className="gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                <Wallet size={14} />
                Connect Wallet
              </Button>
            )}
            <Link href="/input">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                Data Entry
                <ChevronRight size={14} />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* ── Page Title ────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Analyst Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Encrypted patient results — FHE-secured on Fhenix Helium Testnet
            </p>
          </div>

          {/* ── Permit Button ───────────────────────────────────────────────── */}
          <div className="flex flex-col items-end gap-1">
            <Button
              id="generate-permit-btn"
              onClick={generatePermit}
              disabled={isGeneratingPermit || permitGenerated}
              size="lg"
              className="gap-2 text-sm font-semibold shadow-md transition-all hover:shadow-lg active:scale-95"
              style={
                permitGenerated
                  ? { background: "#15803d", color: "#fff" }
                  : {
                      background:
                        "linear-gradient(135deg,#1e40af 0%,#2563eb 100%)",
                      color: "#fff",
                    }
              }
            >
              {isGeneratingPermit ? (
                <>
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Connecting to Web3…
                </>
              ) : permitGenerated ? (
                <>
                  <Unlock size={16} />
                  Permit Active
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Generate Decryption Permit
                </>
              )}
            </Button>
            {!account && !permitGenerated && (
              <p className="text-[11px] text-slate-400">
                Connect wallet to use real FHE decryption
              </p>
            )}
          </div>
        </div>

        {/* ── Stat Cards ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1: Total Tests Processed */}
          <StatCard
            icon={<Activity size={20} className="text-blue-600" />}
            label="Total Tests Processed"
            iconBg="bg-blue-50"
          >
            <div className="mt-2">
              <span className="text-4xl font-bold text-slate-900 tabular-nums">
                {processedCount}
              </span>
              <span className="ml-2 text-sm text-slate-400">
                / {patients.length} pending
              </span>
            </div>
            <div className="mt-4 h-32 w-full flex items-center justify-center">
              <PieChart width={200} height={120}>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
              </PieChart>
            </div>
          </StatCard>

          {/* Card 2: Critical Risk Population */}
          <StatCard
            icon={<ShieldCheck size={20} className="text-red-500" />}
            label="Critical Risk Population"
            iconBg="bg-red-50"
          >
            <div className="mt-2 flex items-end gap-2">
              {permitGenerated ? (
                <>
                  <span className="text-4xl font-bold text-red-600 tabular-nums">
                    {criticalCount}
                  </span>
                  <span className="mb-1 text-sm text-slate-400">
                    critical patient{criticalCount !== 1 ? "s" : ""}
                  </span>
                </>
              ) : (
                <div className="flex items-center gap-2 mt-1">
                  <div
                    className="rounded px-3 py-1.5 text-sm font-mono font-semibold tracking-widest select-none"
                    style={{
                      background: "#f1f5f9",
                      color: "#94a3b8",
                      letterSpacing: "0.2em",
                    }}
                  >
                    ██████
                  </div>
                  <span className="text-xs text-slate-400">Encrypted</span>
                </div>
              )}
            </div>
            <p className="mt-3 text-xs text-slate-400">
              {permitGenerated
                ? "Revealed via FHE decryption permit"
                : "Generate a permit to reveal the aggregated risk count"}
            </p>
          </StatCard>

          {/* Card 3: Network Status */}
          <StatCard
            icon={<Network size={20} className="text-emerald-500" />}
            label="Network Status"
            iconBg="bg-emerald-50"
          >
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full animate-pulse ${
                  account ? "bg-emerald-500" : "bg-slate-300"
                }`}
                aria-hidden="true"
              />
              <span className="text-lg font-semibold text-slate-800">
                Fhenix Helium Testnet
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-slate-50 px-3 py-2">
                <p className="text-slate-400">Chain ID</p>
                <p className="font-mono font-semibold text-slate-700">8008135</p>
              </div>
              <div className="rounded-md bg-slate-50 px-3 py-2">
                <p className="text-slate-400">Wallet</p>
                <p className="font-mono font-semibold text-slate-700 truncate">
                  {account
                    ? account.slice(0, 6) + "…" + account.slice(-4)
                    : "Not connected"}
                </p>
              </div>
            </div>
          </StatCard>
        </div>

        {/* ── Patient Status Table ───────────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Patient Status
            </h2>
            {!permitGenerated && (
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Lock size={11} />
                Values hidden until permit generated
              </span>
            )}
          </div>

          <div
            className="rounded-xl border border-slate-200 overflow-hidden"
            style={{ boxShadow: "0 1px 4px 0 rgb(0 0 0/0.05)" }}
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                    Patient ID
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Name
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Test Type
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Submitted
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Triage Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient, idx) => (
                  <TableRow
                    key={patient.id}
                    className={
                      idx % 2 === 0
                        ? "bg-white hover:bg-slate-50/70"
                        : "bg-slate-50/30 hover:bg-slate-50/70"
                    }
                    style={{ transition: "background 0.15s" }}
                  >
                    <TableCell className="font-mono text-sm font-semibold text-blue-700">
                      #{patient.id}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      {patient.name}
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm">
                      {patient.testType}
                    </TableCell>
                    <TableCell>
                      {patient.status === "Submitted" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                          Submitted
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Pending</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {permitGenerated ? (
                        <TriageBadge
                          status={
                            patient.testValue > patient.threshold
                              ? "critical"
                              : "normal"
                          }
                        />
                      ) : (
                        <TriageBadge status="encrypted" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <p className="mt-3 text-xs text-slate-400 text-center">
            ⚠️ Raw medical values are{" "}
            <strong className="text-slate-600">never</strong> exposed on this
            dashboard. Only encrypted triage outcomes are revealed via FHE
            permit.
          </p>
        </section>
      </main>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Reusable StatCard wrapper
// ──────────────────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  iconBg,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  iconBg: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5"
      style={{ boxShadow: "0 1px 4px 0 rgb(0 0 0/0.05)" }}
    >
      <div className="flex items-center gap-3">
        <div className={`${iconBg} rounded-lg p-2`}>{icon}</div>
        <p className="text-sm font-medium text-slate-600">{label}</p>
      </div>
      {children}
    </div>
  );
}
