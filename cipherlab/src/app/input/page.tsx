"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  FlaskConical,
  ChevronLeft,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Lock,
  Send,
  Wallet,
} from "lucide-react";
import { usePathFHE } from "@/context/CipherLabContext";
import { kaggleMockData } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Patient = typeof kaggleMockData[0];

type ToastState = {
  visible: boolean;
  message: string;
  type: "info" | "success" | "error";
};

export default function DataEntryPage() {
  const {
    patients,
    submitPatientResult,
    account,
    connectWallet,
  } = usePathFHE();

  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [rawResult, setRawResult] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: "",
    type: "info",
  });

  const pendingPatients = patients.filter((p) => p.status !== "Submitted");
  const selectedPatient: Patient | undefined = patients.find(
    (p) => p.id === Number(selectedPatientId)
  );

  useEffect(() => {
    setRawResult("");
  }, [selectedPatientId]);

  const showToast = (message: string, type: ToastState["type"], duration = 3500) => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), duration);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !rawResult) return;

    const value = Number(rawResult);
    if (isNaN(value) || value < 0) {
      showToast("Please enter a valid numeric result.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (account) {
        showToast("Encrypting with fhenixjs…", "info", 4000);
      } else {
        showToast("Simulating FHE encryption…", "info", 2000);
      }

      await submitPatientResult(selectedPatient.id, value);

      if (account) {
        showToast("✔ Encrypted & secured on-chain!", "success");
      } else {
        showToast("✔ Simulated — connect wallet for real FHE", "success");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Submission failed";
      showToast(`Error: ${msg}`, "error");
    } finally {
      setIsSubmitting(false);
      setSelectedPatientId("");
      setRawResult("");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30" style={{ boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg" style={{ background: "linear-gradient(135deg,#1e40af,#3b82f6)" }}>
              <FlaskConical size={18} className="text-white" strokeWidth={2} />
            </div>
            <div>
              <span className="text-slate-900 font-bold text-lg tracking-tight leading-none">PathFHE</span>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5 tracking-widest uppercase">Data Entry</p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            {account ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono text-emerald-700 max-w-[80px] truncate hidden sm:inline">
                  {account.slice(0, 6) + "…" + account.slice(-4)}
                </span>
              </div>
            ) : (
              <Button id="connect-wallet-input-btn" variant="outline" size="sm" onClick={connectWallet} className="gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-colors">
                <Wallet size={14} />
                Connect Wallet
              </Button>
            )}
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-colors">
                <ChevronLeft size={14} />
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Lab Technician Data Entry</h1>
          <p className="mt-2 text-sm text-slate-500">Results are encrypted client-side before being submitted to the fhEVM contract.</p>
        </div>

        <Card className="border-slate-200 shadow-sm" style={{ boxShadow: "0 4px 24px 0 rgb(0 0 0/0.07)" }}>
          <CardHeader className="border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-blue-50">
                <Shield size={20} className="text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-slate-900">Encrypt & Submit Patient Result</CardTitle>
                <CardDescription className="text-sm text-slate-500 mt-0.5">Values are never stored in plaintext</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6" id="data-entry-form">
              <div className="space-y-1.5">
                <label htmlFor="patient-select" className="block text-sm font-medium text-slate-700">Pending Patient</label>
                <Select value={selectedPatientId} onValueChange={setSelectedPatientId} disabled={isSubmitting}>
                  <SelectTrigger id="patient-select" className="w-full border-slate-200 focus:border-blue-400 focus:ring-blue-100">
                    <SelectValue placeholder="Select a patient…" />
                  </SelectTrigger>
                  <SelectContent>
                    {pendingPatients.length === 0 ? (
                      <SelectItem value="none" disabled>All patients processed</SelectItem>
                    ) : (
                      pendingPatients.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>#{p.id} — {p.name}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedPatient && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700">Test Type</label>
                    <Input id="test-type-field" readOnly value={selectedPatient.testType} className="bg-slate-50 border-slate-200 text-slate-600 cursor-default focus-visible:ring-0 focus-visible:ring-offset-0" tabIndex={-1} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700">Medical Threshold</label>
                    <Input id="threshold-field" readOnly value={`${selectedPatient.threshold}`} className="bg-slate-50 border-slate-200 text-slate-600 cursor-default focus-visible:ring-0 focus-visible:ring-offset-0" tabIndex={-1} />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="raw-result-input" className="block text-sm font-medium text-slate-700">Raw Test Result <span className="text-slate-400 font-normal">(numeric)</span></label>
                <div className="relative">
                  <Input id="raw-result-input" type="number" min={0} placeholder={selectedPatient ? `Enter result for ${selectedPatient.name}…` : "Select a patient first"} value={rawResult} onChange={(e) => setRawResult(e.target.value)} disabled={!selectedPatient || isSubmitting} className="pr-10 border-slate-200 focus:border-blue-400 focus:ring-blue-100" />
                  <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <Shield size={10} /> This value will be encrypted before leaving your browser
                </p>
              </div>

              <Button id="submit-encrypt-btn" type="submit" disabled={!selectedPatient || !rawResult || isSubmitting} className="w-full gap-2 font-semibold text-sm transition-all active:scale-[0.98] shadow-sm" style={{ background: "linear-gradient(135deg,#1e40af 0%,#2563eb 100%)", color: "#fff" }}>
                {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : <><Send size={16} /> Encrypt &amp; Submit to fhEVM</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {patients.some((p) => p.status === "Submitted") && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Submitted Data</p>
            </div>
            <div className="divide-y divide-slate-100">
              {patients
                .filter((p) => p.status === "Submitted")
                .map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 size={15} className="text-emerald-500" />
                      <span className="font-medium text-slate-900">{p.name}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{p.testType}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                      <Lock size={11} /> Encrypted
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>

      <div aria-live="polite" className="fixed bottom-6 right-6 z-50 transition-all duration-300" style={{ transform: toast.visible ? "translateY(0)" : "translateY(120%)", opacity: toast.visible ? 1 : 0 }}>
        <div className="flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-xl text-sm font-medium min-w-[260px]" style={toast.type === "success" ? { background: "#f0fdf4", border: "1px solid #86efac", color: "#15803d" } : toast.type === "error" ? { background: "#fef2f2", border: "1px solid #fca5a5", color: "#dc2626" } : { background: "#eff6ff", border: "1px solid #93c5fd", color: "#1d4ed8" }}>
          {toast.type === "success" ? <CheckCircle2 size={16} /> : toast.type === "error" ? <AlertTriangle size={16} /> : <Loader2 size={16} className="animate-spin" />}
          {toast.message}
        </div>
      </div>
    </div>
  );
}
