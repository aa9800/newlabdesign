import { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Section = "dashboard" | "items" | "mypage" | "virtuallab" | "security" | "navigation" | "admin";

interface InventoryItem {
  id: string;
  name: string;
  category: "EQUIPMENT" | "REAGENT" | "CONSUMABLE" | "PPE" | "SAFETY";
  location: string;
  available: number;
  total: number;
  rented?: string;
  hazard?: boolean;
  consumable?: boolean;
  status: "available" | "low" | "out" | "maintenance";
}

interface RentalRecord {
  id: string;
  itemId: string;
  itemName: string;
  location: string;
  reservedAt: string;
  dueDate: string;
  state: "reserved" | "rented" | "overdue";
}

interface Camera {
  id: string; label: string; zone: string;
  status: "live" | "offline" | "alert"; alert?: string;
}

interface NavTask {
  id: string; destination: string; distance: string; eta: string;
  status: "queued" | "active" | "complete";
}

interface AdminStat {
  label: string; value: string | number; sub?: string; alert?: boolean; section?: Section;
}

interface ToastMsg { id: number; message: string; type: "success" | "error" | "info"; }

// ─── Toast Context ────────────────────────────────────────────────────────────

const ToastCtx = createContext<(msg: string, type?: ToastMsg["type"]) => void>(() => {});

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const counter = useRef(0);

  const push = useCallback((message: string, type: ToastMsg["type"] = "info") => {
    const id = ++counter.current;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: 340 }}>
        {toasts.map(({ id, message, type }) => (
          <div
            key={id}
            className="pointer-events-auto animate-slide-up flex items-start gap-3 rounded-xl px-4 py-3 shadow-lg"
            style={{
              background: type === "success" ? "#111" : type === "error" ? "#C0392B" : "#222",
              border: `1px solid ${type === "success" ? "#4F7942" : type === "error" ? "#E74C3C" : "#333"}`,
            }}
          >
            <span className="font-mono text-[10px] tracking-widest uppercase mt-0.5"
              style={{ color: type === "success" ? "#4F7942" : type === "error" ? "#FF8A7A" : "#888" }}>
              {type === "success" ? "OK" : type === "error" ? "ERR" : "SYS"}
            </span>
            <p className="font-mono text-xs text-white leading-relaxed">{message}</p>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const inventory: InventoryItem[] = [
  { id: "EQ-001", name: "PCR Thermocycler", category: "EQUIPMENT", location: "Lab A / Shelf 2", available: 2, total: 3, status: "available" },
  { id: "EQ-002", name: "Centrifuge 5430R", category: "EQUIPMENT", location: "Lab A / Shelf 1", available: 0, total: 2, rented: "Dr. Yuki Tanaka", status: "out" },
  { id: "EQ-003", name: "UV-Vis Spectrophotometer", category: "EQUIPMENT", location: "Lab B / Bench 4", available: 2, total: 2, status: "available" },
  { id: "EQ-004", name: "Orbital Shaker Incubator", category: "EQUIPMENT", location: "Lab C / Shelf 3", available: 4, total: 4, status: "available" },
  { id: "RG-001", name: "Ethidium Bromide 10mg/mL", category: "REAGENT", location: "Chem Storage C1", available: 3, total: 5, hazard: true, status: "low" },
  { id: "RG-002", name: "TRIS Buffer pH 8.0", category: "REAGENT", location: "Chem Storage C2", available: 8, total: 10, status: "available" },
  { id: "RG-003", name: "Agarose Powder 500g", category: "REAGENT", location: "Chem Storage C1", available: 1, total: 4, status: "low" },
  { id: "CN-001", name: "Pipette Tips 200μL (×1000)", category: "CONSUMABLE", location: "Lab A / Shelf 5", available: 12, total: 20, consumable: true, status: "available" },
  { id: "CN-002", name: "Microcentrifuge Tubes 1.5mL", category: "CONSUMABLE", location: "Lab B / Shelf 2", available: 0, total: 15, consumable: true, status: "out" },
  { id: "CN-003", name: "PCR Strips (×125)", category: "CONSUMABLE", location: "Lab A / Shelf 5", available: 6, total: 8, consumable: true, status: "low" },
  { id: "PP-001", name: "Nitrile Gloves (Box M)", category: "PPE", location: "Safety Station 1", available: 5, total: 10, status: "low" },
  { id: "PP-002", name: "Safety Goggles Class B", category: "PPE", location: "Safety Station 1", available: 8, total: 8, status: "available" },
  { id: "PP-003", name: "Lab Coat (M / L)", category: "PPE", location: "Entrance Locker", available: 3, total: 6, status: "available" },
  { id: "SF-001", name: "Fume Hood Cabinet", category: "SAFETY", location: "Lab B / Wall", available: 1, total: 1, hazard: true, status: "available" },
  { id: "SF-002", name: "Biosafety Cabinet Class II", category: "SAFETY", location: "Lab C / Zone 3", available: 0, total: 3, rented: "Dr. Lena Fischer", hazard: true, status: "maintenance" },
  { id: "SF-003", name: "Liquid Nitrogen Dewar 30L", category: "SAFETY", location: "Cryo Bay D", available: 2, total: 5, hazard: true, status: "available" },
];

const myRentals: RentalRecord[] = [
  { id: "RNT-2841", itemId: "EQ-001", itemName: "PCR Thermocycler", location: "Lab A / Shelf 2", reservedAt: "2026-08-28 09:14", dueDate: "2026-08-30", state: "reserved" },
  { id: "RNT-2803", itemId: "PP-002", itemName: "Safety Goggles Class B", location: "Safety Station 1", reservedAt: "2026-08-27 14:30", dueDate: "2026-08-28", state: "overdue" },
  { id: "RNT-2790", itemId: "RG-002", itemName: "TRIS Buffer pH 8.0", location: "Chem Storage C2", reservedAt: "2026-08-26 11:00", dueDate: "2026-09-05", state: "rented" },
];

const cameras: Camera[] = [
  { id: "CAM-01", label: "Lab Entrance", zone: "Zone A", status: "live" },
  { id: "CAM-02", label: "Biosafety Room", zone: "Zone B", status: "alert", alert: "Unauthorized access detected" },
  { id: "CAM-03", label: "Chemical Storage", zone: "Zone C", status: "live" },
  { id: "CAM-04", label: "Cryogenics Bay", zone: "Zone D", status: "live" },
  { id: "CAM-05", label: "RazBot Charging", zone: "Zone E", status: "live" },
  { id: "CAM-06", label: "Corridor North", zone: "Zone F", status: "offline" },
];

const navTasks: NavTask[] = [
  { id: "NAV-001", destination: "Biosafety Cabinet B2", distance: "14.2m", eta: "00:32", status: "active" },
  { id: "NAV-002", destination: "Chemical Storage C1", distance: "28.7m", eta: "01:04", status: "queued" },
  { id: "NAV-003", destination: "Charging Dock E0", distance: "9.1m", eta: "00:21", status: "queued" },
  { id: "NAV-004", destination: "Specimen Cooler A3", distance: "6.5m", eta: "00:15", status: "complete" },
];

const adminStats: AdminStat[] = [
  { label: "Total Items", value: 16, sub: "Registered in DB" },
  { label: "Low Stock", value: 5, sub: "≤ 30% remaining", alert: true },
  { label: "Currently Rented", value: 3, sub: "Active rentals" },
  { label: "Damage Reports", value: 1, sub: "Pending review", alert: true },
  { label: "Safety Events", value: 2, sub: "Last 24 hours", alert: true },
  { label: "Unanswered CS", value: 4, sub: "Open inquiries", alert: true },
  { label: "Overdue", value: 1, sub: "Past due date", alert: true },
];

// ─── Shared Components ────────────────────────────────────────────────────────

function StatusDot({ status }: { status: "online" | "offline" | "alert" }) {
  const colors = { online: "bg-[#4F7942]", offline: "bg-[#888]", alert: "bg-amber-500" };
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[status]} ${status === "online" ? "status-online" : ""}`} />;
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-[0.18em] text-[#888] ${className}`}>
      {children}
    </span>
  );
}

function BatteryBar({ level }: { level: number }) {
  const color = level > 50 ? "#4F7942" : level > 20 ? "#D4A017" : "#C0392B";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1.5 bg-[#E8E8E8] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${level}%`, background: color }} />
      </div>
      <span className="font-mono text-xs text-[#111]">{level}%</span>
    </div>
  );
}

const categoryColor: Record<string, string> = {
  EQUIPMENT: "#4F7942", REAGENT: "#2563EB", CONSUMABLE: "#7C3AED",
  PPE: "#D97706", SAFETY: "#DC2626",
};

const statusLabel: Record<string, { label: string; bg: string; text: string }> = {
  available: { label: "Available", bg: "#D4E8CF", text: "#4F7942" },
  low:       { label: "Low Stock", bg: "#FEF3C7", text: "#D97706" },
  out:       { label: "Out of Stock", bg: "#FEE2E2", text: "#DC2626" },
  maintenance: { label: "Maintenance", bg: "#E5E7EB", text: "#6B7280" },
};

// ─── Pickup Guide Modal ───────────────────────────────────────────────────────

function PickupModal({ item, onClose, onConfirm }: {
  item: RentalRecord; onClose: () => void; onConfirm: () => void;
}) {
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);

  const steps = [
    { label: "Robot Guidance", desc: "RazBot will navigate to the item location and guide you to it. Press 'Start Guidance' to dispatch the robot." },
    { label: "Arrive at Location", desc: `Proceed to ${item.location}. RazBot will be waiting with the item. Confirm your arrival.` },
    { label: "QR Scan Confirm", desc: "Scan the QR code on the item or enter the item code manually to confirm pickup and finalize rental." },
  ];

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); setCode(item.itemId); }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-[#E2E2E2] shadow-2xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F0F0F0]">
          <div>
            <Label>Pickup Workflow</Label>
            <p className="font-display text-lg font-light mt-0.5">{item.itemName}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F4F4F2] font-mono text-[#888]">✕</button>
        </div>

        {/* Step indicators */}
        <div className="flex gap-0 px-6 py-4 border-b border-[#F0F0F0]">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center font-mono text-[10px] transition-all ${
                  i < step ? "bg-[#4F7942] border-[#4F7942] text-white" :
                  i === step ? "border-[#111] text-[#111]" : "border-[#D0D0D0] text-[#D0D0D0]"
                }`}>{i < step ? "✓" : i + 1}</div>
                <Label className={i === step ? "text-[#111]" : ""}>{s.label}</Label>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-px mx-2 mb-4 ${i < step ? "bg-[#4F7942]" : "bg-[#E2E2E2]"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="px-6 py-6">
          <p className="text-sm text-[#444] leading-relaxed">{steps[step].desc}</p>

          {step === 2 && (
            <div className="mt-4 space-y-3">
              <div
                className="relative rounded-xl overflow-hidden flex items-center justify-center cursor-pointer"
                style={{ height: 120, background: "#0D0D0D" }}
                onClick={handleScan}
              >
                {["top-3 left-3", "top-3 right-3", "bottom-3 left-3", "bottom-3 right-3"].map((pos, i) => (
                  <div key={i} className={`absolute ${pos} w-4 h-4`}>
                    <div className={`w-full h-full border-[#4F7942] border-2 ${pos.includes("top") ? "border-b-0" : "border-t-0"} ${pos.includes("left") ? "border-r-0" : "border-l-0"}`} />
                  </div>
                ))}
                {scanning ? (
                  <>
                    <div className="absolute inset-x-4 h-px bg-[#4F7942] scan-line" style={{ top: "50%" }} />
                    <p className="font-mono text-[10px] text-[#4F7942] tracking-widest uppercase">Scanning…</p>
                  </>
                ) : code ? (
                  <p className="font-display text-xl text-white font-light animate-fade-in">{code}</p>
                ) : (
                  <p className="font-mono text-[10px] text-[#555] tracking-widest uppercase">Tap to scan QR</p>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  value={code} onChange={e => setCode(e.target.value)}
                  placeholder="Enter item code manually"
                  className="flex-1 border border-[#E2E2E2] rounded-lg px-3 py-2 font-mono text-xs text-[#111] outline-none focus:border-[#4F7942]"
                />
                <button onClick={handleScan} className="px-4 py-2 border border-[#E2E2E2] rounded-lg font-mono text-[10px] uppercase tracking-widest text-[#888] hover:border-[#111] transition-all">Scan</button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-6 pb-6">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="flex-1 py-3 border border-[#E2E2E2] rounded-xl font-mono text-[11px] uppercase tracking-widest text-[#888] hover:border-[#111] hover:text-[#111] transition-all">
              Back
            </button>
          )}
          {step < 2 ? (
            <button onClick={() => setStep(s => s + 1)} className="flex-1 py-3 bg-[#111] text-white rounded-xl font-mono text-[11px] uppercase tracking-widest hover:bg-[#222] transition-colors">
              {step === 0 ? "Dispatch RazBot" : "Arrived"}
            </button>
          ) : (
            <button
              onClick={onConfirm}
              disabled={!code}
              className="flex-1 py-3 rounded-xl font-mono text-[11px] uppercase tracking-widest transition-all disabled:opacity-30"
              style={{ background: code ? "#4F7942" : "#ccc", color: "white" }}
            >
              Confirm Pickup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ onNavigate }: { onNavigate: (s: Section) => void }) {
  const toast = useContext(ToastCtx);
  const [battery, setBattery] = useState(74);
  const [time, setTime] = useState(new Date());
  const [uptime, setUptime] = useState(18274);
  const [robotX] = useState(230);
  const [robotY] = useState(95);

  useEffect(() => {
    const t = setInterval(() => { setTime(new Date()); setUptime(u => u + 1); }, 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0");
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
    return `${h}:${m}:${(s % 60).toString().padStart(2, "0")}`;
  };

  return (
    <div className="animate-slide-up grid grid-cols-12 grid-rows-[auto_auto_auto] gap-4 p-6 h-full overflow-y-auto">
      {/* Hero status */}
      <div className="bento-card col-span-7 rounded-2xl p-8 flex flex-col justify-between min-h-[220px]" style={{ background: "#111111" }}>
        <div className="flex items-start justify-between">
          <div>
            <Label className="text-[#4F7942]">System Status</Label>
            <h2 className="font-display text-5xl text-white mt-2 leading-none font-light">
              RazBot<em className="text-[#4F7942]">·</em>01
            </h2>
            <p className="font-mono text-[11px] text-[#444] mt-2 tracking-wider">Raspberry Pi 5 · ARM Cortex-A76 · 8GB LPDDR4X</p>
          </div>
          <div className="flex items-center gap-2 bg-[#1D1D1D] rounded-full px-4 py-2">
            <StatusDot status="online" />
            <span className="font-mono text-[11px] text-[#4F7942] tracking-widest uppercase">Operational</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-6 mt-6">
          {[{ label: "Uptime", value: fmt(uptime) }, { label: "Tasks Queued", value: "3" }, { label: "Current Zone", value: "Zone B" }].map(({ label, value }) => (
            <div key={label}><Label className="text-[#555]">{label}</Label><p className="font-mono text-xl text-white mt-1">{value}</p></div>
          ))}
        </div>
      </div>

      {/* Battery */}
      <div className="bento-card col-span-5 rounded-2xl p-7 flex flex-col justify-between min-h-[220px]">
        <div>
          <Label>Power Management</Label>
          <div className="flex items-end gap-2 mt-3">
            <span className="font-display text-6xl font-light text-[#111] leading-none">{battery}</span>
            <span className="font-display text-2xl text-[#888] mb-2">%</span>
          </div>
          <p className="text-xs text-[#888] mt-1">Est. 4h 12m remaining</p>
        </div>
        <div className="space-y-3">
          <BatteryBar level={battery} />
          <div className="grid grid-cols-2 gap-4">
            {[{ label: "Voltage", value: "24.1V" }, { label: "Draw", value: "2.3A" }, { label: "Temp", value: "38°C" }, { label: "Cycles", value: "214" }].map(({ label, value }) => (
              <div key={label}><Label>{label}</Label><p className="font-mono text-sm text-[#111] mt-0.5">{value}</p></div>
            ))}
          </div>
        </div>
      </div>

      {/* Floor map */}
      <div className="bento-card col-span-8 rounded-2xl p-7 min-h-[260px]">
        <div className="flex items-center justify-between mb-4">
          <Label>Indoor Location — Floor 2</Label>
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#4F7942] status-online" /><Label>Live Tracking</Label></div>
        </div>
        <div className="relative rounded-xl overflow-hidden bg-[#F4F4F1] border border-[#E2E2E2]" style={{ height: 180 }}>
          <svg viewBox="0 0 600 180" className="w-full h-full">
            {[{ x: 10, y: 10, w: 130, h: 80, t: "Zone A" }, { x: 150, y: 10, w: 160, h: 80, t: "Zone B" }, { x: 320, y: 10, w: 120, h: 80, t: "Zone C" }, { x: 450, y: 10, w: 140, h: 80, t: "Zone D" }, { x: 10, y: 100, w: 200, h: 70, t: "Zone E" }, { x: 220, y: 100, w: 220, h: 70, t: "Zone F" }, { x: 450, y: 100, w: 140, h: 70, t: "Zone G" }].map(({ x, y, w, h, t }) => (
              <g key={t}><rect x={x} y={y} width={w} height={h} rx="4" fill="white" stroke="#D0D0D0" strokeWidth="1.5"/><text x={x + w/2} y={y + h/2 + 4} textAnchor="middle" fill="#CCCCCC" fontSize="9" fontFamily="'JetBrains Mono',monospace" letterSpacing="2">{t}</text></g>
            ))}
            <rect x="10" y="88" width="580" height="14" fill="#EDEDE9" />
            <polyline points="230,138 230,95 380,50" fill="none" stroke="#4F7942" strokeWidth="1.5" strokeDasharray="6 3" opacity="0.6"/>
            <circle cx={robotX} cy={robotY} r="10" fill="#4F7942" opacity="0.15"/>
            <circle cx={robotX} cy={robotY} r="5" fill="#4F7942"/>
            <circle cx={robotX} cy={robotY} r="5" fill="none" stroke="#4F7942" strokeWidth="1.5" opacity="0.4">
              <animate attributeName="r" values="5;14;5" dur="2s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
            </circle>
            <rect x="350" y="35" width="60" height="30" rx="3" fill="#4F7942" opacity="0.1" stroke="#4F7942" strokeWidth="1"/>
            <text x="380" y="53" textAnchor="middle" fill="#4F7942" fontSize="8" fontFamily="'JetBrains Mono',monospace" letterSpacing="1.5">DEST</text>
          </svg>
        </div>
      </div>

      {/* Sensors */}
      <div className="bento-card col-span-4 rounded-2xl p-7">
        <Label>Environment Sensors</Label>
        <div className="mt-4 space-y-4">
          {[{ label: "Temperature", value: "21.4°C", bar: 68 }, { label: "Humidity", value: "44%", bar: 44 }, { label: "CO₂ Level", value: "412ppm", bar: 41 }, { label: "Air Quality", value: "Good", bar: 82 }].map(({ label, value, bar }) => (
            <div key={label}>
              <div className="flex justify-between items-center mb-1"><Label>{label}</Label><span className="font-mono text-xs text-[#111]">{value}</span></div>
              <div className="h-0.5 bg-[#E8E8E8] rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-[#4F7942] transition-all" style={{ width: `${bar}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="col-span-5 grid grid-cols-2 gap-3">
        {[
          { label: "View Item Catalog", sub: "Browse & reserve lab equipment", section: "items" as Section, accent: false },
          { label: "My Rentals", sub: "Track your active reservations", section: "mypage" as Section, accent: false },
          { label: "Virtual Lab", sub: "2.5D digital twin view", section: "virtuallab" as Section, accent: false },
          { label: "Admin Console", sub: "Manage system & inventory", section: "admin" as Section, accent: false },
        ].map(({ label, sub, section }) => (
          <button key={section} onClick={() => onNavigate(section)} className="bento-card text-left rounded-xl p-5 hover:border-[#4F7942] hover:shadow-sm transition-all group">
            <p className="text-sm font-medium text-[#111] group-hover:text-[#4F7942] transition-colors">{label}</p>
            <Label className="mt-1 block">{sub}</Label>
          </button>
        ))}
      </div>

      {/* Activity log */}
      <div className="bento-card col-span-7 rounded-2xl p-7">
        <div className="flex items-center justify-between mb-4"><Label>Activity Log</Label><Label className="cursor-blink">Live</Label></div>
        <div className="space-y-3">
          {[{ time: "14:22:08", event: "Sample retrieval — Specimen A12 complete", type: "action", zone: "Zone A" }, { time: "14:19:43", event: "QR scan confirmed — EQ-004 returned by Dr. Park", type: "scan", zone: "Zone D" }, { time: "14:17:11", event: "Obstacle avoided — corridor junction near Zone B", type: "nav", zone: "Corridor" }, { time: "14:15:00", event: "Charging cycle complete — 74% capacity reached", type: "power", zone: "Zone E" }].map(({ time: t, event, type, zone }) => (
            <div key={t} className="flex gap-4 border-b border-[#F4F4F2] pb-3 last:border-0 last:pb-0">
              <Label className="text-[#4F7942] whitespace-nowrap">{t}</Label>
              <p className="text-xs text-[#111] flex-1">{event}</p>
              <Label className="whitespace-nowrap">{zone}</Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Items ────────────────────────────────────────────────────────────────────

function Items() {
  const toast = useContext(ToastCtx);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const categories = ["ALL", "EQUIPMENT", "REAGENT", "CONSUMABLE", "PPE", "SAFETY"];
  const locations = ["ALL", ...Array.from(new Set(inventory.map(i => i.location.split(" / ")[0]))).sort()];

  const filtered = inventory.filter(item => {
    const catOk = categoryFilter === "ALL" || item.category === categoryFilter;
    const locOk = locationFilter === "ALL" || item.location.startsWith(locationFilter);
    const searchOk = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.id.toLowerCase().includes(search.toLowerCase()) || item.location.toLowerCase().includes(search.toLowerCase());
    return catOk && locOk && searchOk;
  });

  const handleScan = () => {
    setScanning(true); setScanResult(null);
    setTimeout(() => {
      const item = inventory[Math.floor(Math.random() * inventory.length)];
      setScanning(false); setScanResult(item.id); setSelected(item);
    }, 2400);
  };

  const handleReserve = (item: InventoryItem) => {
    if (item.status === "out") { toast("This item is currently out of stock.", "error"); return; }
    if (item.status === "maintenance") { toast("This item is under maintenance.", "error"); return; }
    toast(`${item.consumable ? "Usage" : "Reservation"} confirmed for ${item.name}`, "success");
  };

  return (
    <div className="animate-slide-up grid grid-cols-12 gap-4 p-6 h-full overflow-y-auto">
      {/* Header */}
      <div className="col-span-12 flex flex-wrap items-end gap-4 border-b border-[#E2E2E2] pb-5">
        <div className="flex-1 min-w-0">
          <Label>Items & Reservations</Label>
          <h2 className="font-display text-4xl font-light mt-1">Lab Equipment Catalog</h2>
        </div>
        {/* Search */}
        <div className="flex items-center gap-2 border border-[#E2E2E2] rounded-xl px-4 py-2.5 bg-white">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.5" stroke="#888" strokeWidth="1.2"/><line x1="9.5" y1="9.5" x2="12" y2="12" stroke="#888" strokeWidth="1.2" strokeLinecap="round"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items, ID, location…" className="font-mono text-xs text-[#111] outline-none placeholder:text-[#CCC] w-48"/>
        </div>
        {/* Location filter */}
        <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} className="border border-[#E2E2E2] rounded-xl px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-[#888] bg-white outline-none cursor-pointer">
          {locations.map(l => <option key={l} value={l}>{l === "ALL" ? "All Locations" : l}</option>)}
        </select>
      </div>

      {/* Category tabs */}
      <div className="col-span-12 flex gap-2 flex-wrap">
        {categories.map(c => (
          <button key={c} onClick={() => setCategoryFilter(c)}
            className={`font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded-full border transition-all duration-200 ${
              categoryFilter === c ? "text-white border-transparent" : "bg-transparent text-[#888] border-[#E2E2E2] hover:border-[#888] hover:text-[#111]"
            }`}
            style={categoryFilter === c ? { background: c === "ALL" ? "#111" : categoryColor[c] } : {}}
          >{c}</button>
        ))}
        <span className="ml-auto font-mono text-[10px] text-[#888] self-center">{filtered.length} items</span>
      </div>

      {/* Grid */}
      <div className="col-span-8 grid grid-cols-2 gap-3 content-start">
        {filtered.length === 0 && (
          <div className="col-span-2 bento-card rounded-xl p-12 flex flex-col items-center justify-center text-center">
            <p className="font-mono text-xs text-[#AAAAAA] tracking-widest uppercase">No items match your filters</p>
          </div>
        )}
        {filtered.map(item => {
          const s = statusLabel[item.status];
          return (
            <button key={item.id} onClick={() => setSelected(item)}
              className={`bento-card text-left rounded-xl p-5 transition-all duration-200 ${selected?.id === item.id ? "border-[#4F7942] shadow-[0_0_0_1px_#4F7942]" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Label className="text-[#888]">{item.id}</Label>
                  <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full border"
                    style={{ color: categoryColor[item.category], borderColor: categoryColor[item.category] + "40", background: categoryColor[item.category] + "10" }}>
                    {item.category}
                  </span>
                  {item.hazard && <span className="font-mono text-[9px] uppercase tracking-widest text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">⚠ Hazard</span>}
                  {item.consumable && <span className="font-mono text-[9px] uppercase tracking-widest text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">Consumable</span>}
                </div>
              </div>
              <p className="text-sm font-medium text-[#111] leading-snug">{item.name}</p>
              <Label className="mt-1 block truncate">{item.location}</Label>
              <div className="flex items-center justify-between mt-3">
                <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.text }}>{s.label}</span>
                <span className="font-mono text-xs text-[#888]">{item.available}/{item.total}</span>
              </div>
              {item.rented && <p className="font-mono text-[10px] text-[#888] mt-2 pt-2 border-t border-[#F0F0F0] truncate">→ {item.rented}</p>}
            </button>
          );
        })}
      </div>

      {/* Side panel */}
      <div className="col-span-4 space-y-4 sticky top-0">
        {/* QR Scanner */}
        <div className="bento-card rounded-2xl p-6">
          <Label>QR Scanner</Label>
          <div className="relative mt-4 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer" style={{ height: 180, background: "#0D0D0D" }} onClick={handleScan}>
            {["top-3 left-3","top-3 right-3","bottom-3 left-3","bottom-3 right-3"].map((pos, i) => (
              <div key={i} className={`absolute ${pos} w-5 h-5`}>
                <div className={`w-full h-full border-[#4F7942] border-2 ${pos.includes("top")?"border-b-0":"border-t-0"} ${pos.includes("left")?"border-r-0":"border-l-0"} rounded-sm`}/>
              </div>
            ))}
            {scanning ? (
              <><div className="absolute inset-x-4 h-px bg-[#4F7942] scan-line" style={{top:"50%"}}/><p className="font-mono text-[10px] text-[#4F7942] tracking-widest uppercase">Scanning…</p></>
            ) : scanResult ? (
              <div className="text-center animate-fade-in"><p className="font-mono text-[10px] text-[#4F7942] tracking-widest uppercase mb-1">Detected</p><p className="font-display text-2xl text-white font-light">{scanResult}</p></div>
            ) : (
              <div className="text-center"><div className="grid grid-cols-3 gap-0.5 mb-3 mx-auto w-9">{Array.from({length:9}).map((_,i)=><div key={i} className={`w-3 h-3 rounded-sm ${[0,1,3,4,8].includes(i)?"bg-[#4F7942]":"bg-[#222]"}`}/>)}</div><p className="font-mono text-[10px] text-[#555] tracking-widest uppercase">Tap to scan</p></div>
            )}
          </div>
          <button onClick={handleScan} className="w-full mt-3 py-2.5 font-mono text-[11px] uppercase tracking-widest rounded-xl border border-[#111] text-[#111] hover:bg-[#111] hover:text-white transition-all duration-200">Initiate Scan</button>
        </div>

        {/* Item detail */}
        {selected ? (
          <div className="bento-card rounded-2xl p-6 animate-fade-in">
            <Label>Item Detail</Label>
            <div className="flex items-start gap-2 mt-2">
              <p className="font-display text-xl font-light leading-snug flex-1">{selected.name}</p>
              <span className="font-mono text-[9px] px-2 py-0.5 rounded-full" style={{ background: statusLabel[selected.status].bg, color: statusLabel[selected.status].text }}>{statusLabel[selected.status].label}</span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { k: "ID", v: selected.id },
                { k: "Category", v: selected.category },
                { k: "Location", v: selected.location },
                { k: "Availability", v: `${selected.available} of ${selected.total}` },
                { k: "Type", v: selected.consumable ? "Consumable (Usage)" : "Reusable (Rental)" },
                { k: "Hazardous", v: selected.hazard ? "Yes — PPE Required" : "No" },
                { k: "Current Renter", v: selected.rented ?? "—" },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between items-start gap-2">
                  <Label>{k}</Label>
                  <span className="font-mono text-xs text-[#111] text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 mt-5">
              <button onClick={() => handleReserve(selected)} className="py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg text-white hover:opacity-90 transition-opacity" style={{ background: "#4F7942" }}>
                {selected.consumable ? "Log Usage" : "Reserve"}
              </button>
              <button className="py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg border border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111] transition-all">Return</button>
            </div>
          </div>
        ) : (
          <div className="bento-card rounded-2xl p-6 flex items-center justify-center" style={{ minHeight: 140 }}>
            <p className="font-mono text-[11px] text-[#AAAAAA] tracking-widest uppercase">Select an item</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── My Page ──────────────────────────────────────────────────────────────────

function MyPage() {
  const toast = useContext(ToastCtx);
  const [rentals, setRentals] = useState<RentalRecord[]>(myRentals);
  const [pickupItem, setPickupItem] = useState<RentalRecord | null>(null);
  const [activeTab, setActiveTab] = useState<"reserved" | "rented" | "all">("all");

  const filtered = activeTab === "all" ? rentals : rentals.filter(r =>
    activeTab === "reserved" ? r.state === "reserved" : ["rented", "overdue"].includes(r.state)
  );

  const handlePickupDone = (id: string) => {
    setRentals(r => r.map(x => x.id === id ? { ...x, state: "rented" as const } : x));
    setPickupItem(null);
    toast("Pickup confirmed! Rental is now active.", "success");
  };

  const handleReturn = (r: RentalRecord) => {
    toast(`Return initiated for ${r.itemName}. RazBot dispatched.`, "info");
  };

  const stateColors: Record<string, { bg: string; text: string; label: string }> = {
    reserved: { bg: "#DBEAFE", text: "#2563EB", label: "Reserved" },
    rented:   { bg: "#D4E8CF", text: "#4F7942", label: "Rented" },
    overdue:  { bg: "#FEE2E2", text: "#DC2626", label: "Overdue" },
  };

  return (
    <div className="animate-slide-up p-6 h-full overflow-y-auto">
      {pickupItem && (
        <PickupModal item={pickupItem} onClose={() => setPickupItem(null)} onConfirm={() => handlePickupDone(pickupItem.id)} />
      )}

      {/* Header */}
      <div className="flex items-end justify-between border-b border-[#E2E2E2] pb-5 mb-6">
        <div>
          <Label>My Page</Label>
          <h2 className="font-display text-4xl font-light mt-1">Rental Dashboard</h2>
        </div>
        <div className="flex gap-2">
          {(["all", "reserved", "rented"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${
                activeTab === tab ? "bg-[#111] text-white border-[#111]" : "text-[#888] border-[#E2E2E2] hover:border-[#888]"
              }`}>{tab === "all" ? "All" : tab}</button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Reservations", value: rentals.filter(r => r.state === "reserved").length },
          { label: "Currently Rented", value: rentals.filter(r => r.state === "rented").length },
          { label: "Overdue", value: rentals.filter(r => r.state === "overdue").length, alert: true },
          { label: "Restock Alerts", value: 2 },
        ].map(({ label, value, alert }) => (
          <div key={label} className={`bento-card rounded-xl p-5 ${alert && value > 0 ? "border-red-200" : ""}`}>
            <Label className={alert && value > 0 ? "text-red-500" : ""}>{label}</Label>
            <p className={`font-display text-4xl font-light mt-1 ${alert && value > 0 ? "text-red-600" : "text-[#111]"}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Rental cards */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(r => {
          const s = stateColors[r.state];
          const isOverdue = r.state === "overdue";
          return (
            <div key={r.id} className={`bento-card rounded-xl p-6 flex flex-col gap-4 ${isOverdue ? "border-red-200" : ""}`}>
              <div className="flex items-start justify-between">
                <div>
                  <Label>{r.id}</Label>
                  <p className="font-medium text-sm text-[#111] mt-1">{r.itemName}</p>
                  <Label className="mt-1 block">{r.location}</Label>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-1 rounded-full" style={{ background: s.bg, color: s.text }}>{s.label}</span>
              </div>

              {isOverdue && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 status-online" />
                  <p className="font-mono text-[10px] text-red-600">Due: {r.dueDate} — Please return immediately</p>
                </div>
              )}

              <div className="space-y-2">
                {[{ k: "Reserved", v: r.reservedAt }, { k: "Due Date", v: r.dueDate }].map(({ k, v }) => (
                  <div key={k} className="flex justify-between"><Label>{k}</Label><span className="font-mono text-[10px] text-[#111]">{v}</span></div>
                ))}
              </div>

              <div className="flex gap-2 mt-auto pt-2 border-t border-[#F0F0F0]">
                {r.state === "reserved" && (
                  <button onClick={() => setPickupItem(r)} className="flex-1 py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg bg-[#111] text-white hover:bg-[#222] transition-colors">
                    Pick Up
                  </button>
                )}
                {(r.state === "rented" || r.state === "overdue") && (
                  <button onClick={() => handleReturn(r)} className="flex-1 py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg border transition-all"
                    style={isOverdue ? { borderColor: "#DC2626", color: "#DC2626" } : { borderColor: "#E2E2E2", color: "#888" }}>
                    Return
                  </button>
                )}
                <button className="px-3 py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg border border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111] transition-all">
                  Report
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Restock subscriptions */}
      <div className="bento-card rounded-2xl p-6 mt-6">
        <Label className="mb-4 block">Restock Notification Subscriptions</Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { item: "Centrifuge 5430R", id: "EQ-002", status: "Waiting" },
            { item: "Microcentrifuge Tubes 1.5mL", id: "CN-002", status: "In Stock Soon" },
          ].map(({ item, id, status }) => (
            <div key={id} className="flex items-center justify-between border border-[#F0F0F0] rounded-lg px-4 py-3">
              <div>
                <p className="text-xs font-medium text-[#111]">{item}</p>
                <Label>{id}</Label>
              </div>
              <span className="font-mono text-[9px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 uppercase tracking-widest">{status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* My Inquiries */}
      <div className="bento-card rounded-2xl p-6 mt-4">
        <Label className="mb-4 block">My Inquiries</Label>
        <div className="space-y-3">
          {[
            { id: "INQ-091", msg: "Biosafety Cabinet Class II not responding to QR scan", date: "2026-08-27", answered: false },
            { id: "INQ-088", msg: "Requesting extended rental period for PCR Thermocycler", date: "2026-08-24", answered: true },
          ].map(({ id, msg, date, answered }) => (
            <div key={id} className="flex items-center gap-4 border-b border-[#F4F4F2] pb-3 last:border-0">
              <div className="flex-1">
                <Label className="mr-2">{id}</Label>
                <p className="text-xs text-[#333] mt-0.5">{msg}</p>
                <Label className="mt-1">{date}</Label>
              </div>
              <span className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full ${answered ? "bg-[#D4E8CF] text-[#4F7942]" : "bg-[#F0F0EE] text-[#888]"}`}>
                {answered ? "Answered" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Virtual Lab ──────────────────────────────────────────────────────────────

function VirtualLab() {
  const [selectedObj, setSelectedObj] = useState<InventoryItem | null>(null);
  const [room, setRoom] = useState("Lab A");
  const [search, setSearch] = useState("");
  const [showRoute, setShowRoute] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const toast = useContext(ToastCtx);

  const rooms = ["Lab A", "Lab B", "Lab C", "Chem Storage", "Cryo Bay", "Safety Station"];

  const roomItems = inventory.filter(i => {
    const locRoom = i.location.split(" / ")[0];
    const inRoom = locRoom === room || (room === "Chem Storage" && i.location.includes("Chem")) || (room === "Cryo Bay" && i.location.includes("Cryo")) || (room === "Safety Station" && i.location.includes("Safety"));
    const searchOk = !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.id.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase());
    return inRoom && searchOk;
  });

  const statusColors: Record<string, string> = { available: "#4F7942", low: "#D97706", out: "#DC2626", maintenance: "#9CA3AF" };

  // 2.5D isometric shelf positions
  const shelves = [
    { id: "shelf-1", x: 40, y: 80, label: "Shelf 01" },
    { id: "shelf-2", x: 200, y: 80, label: "Shelf 02" },
    { id: "shelf-3", x: 360, y: 80, label: "Shelf 03" },
    { id: "shelf-4", x: 40, y: 200, label: "Bench 01" },
    { id: "shelf-5", x: 200, y: 200, label: "Bench 02" },
    { id: "shelf-6", x: 360, y: 200, label: "Bench 03" },
  ];

  return (
    <div className="animate-slide-up grid grid-cols-12 gap-4 p-6 h-full overflow-y-auto">
      {/* Header */}
      <div className="col-span-12 flex items-end justify-between border-b border-[#E2E2E2] pb-5">
        <div>
          <Label>Digital Twin</Label>
          <h2 className="font-display text-4xl font-light mt-1">Virtual Lab — 2.5D View</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#D4E8CF] rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4F7942] status-online" />
            <Label className="text-[#4F7942]">Realtime Sync Active</Label>
          </div>
        </div>
      </div>

      {/* Room tabs */}
      <div className="col-span-12 flex items-center gap-2 flex-wrap">
        {rooms.map(r => (
          <button key={r} onClick={() => { setRoom(r); setSelectedObj(null); }}
            className={`font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${room === r ? "bg-[#111] text-white border-[#111]" : "text-[#888] border-[#E2E2E2] hover:text-[#111] hover:border-[#888]"}`}>{r}</button>
        ))}
        <div className="ml-auto flex items-center gap-2 border border-[#E2E2E2] rounded-xl px-3 py-2 bg-white">
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.5" stroke="#888" strokeWidth="1.2"/><line x1="9.5" y1="9.5" x2="12" y2="12" stroke="#888" strokeWidth="1.2" strokeLinecap="round"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or ID…" className="font-mono text-[11px] text-[#111] outline-none placeholder:text-[#CCC] w-36"/>
        </div>
      </div>

      {/* 2.5D Canvas */}
      <div className="col-span-8 bento-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <Label>{room} — Interactive Floor View</Label>
          <div className="flex items-center gap-4">
            {Object.entries({ available: "Available", low: "Low", out: "Out", maintenance: "Maintenance" }).map(([k, v]) => (
              <div key={k} className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: statusColors[k] }} /><Label>{v}</Label></div>
            ))}
          </div>
        </div>

        <div className="relative rounded-xl bg-[#F4F4F1] border border-[#E2E2E2] overflow-hidden" style={{ height: 360 }}>
          <svg viewBox="0 0 560 340" className="w-full h-full">
            {/* Floor */}
            <rect x="0" y="0" width="560" height="340" fill="#F4F4F1"/>
            {/* Grid lines */}
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 46} x2="560" y2={i * 46} stroke="#E8E8E4" strokeWidth="0.5"/>
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 62} y1="0" x2={i * 62} y2="340" stroke="#E8E8E4" strokeWidth="0.5"/>
            ))}

            {/* Walls */}
            <rect x="10" y="10" width="540" height="320" rx="4" fill="none" stroke="#D0D0CC" strokeWidth="1.5"/>
            {/* Door */}
            <rect x="250" y="326" width="60" height="6" rx="2" fill="white" stroke="#D0D0CC" strokeWidth="1"/>
            <text x="280" y="335" textAnchor="middle" fill="#BBBBBB" fontSize="7" fontFamily="'JetBrains Mono',monospace">EXIT</text>

            {/* Shelves */}
            {shelves.map((shelf) => {
              const shelfItems = roomItems.slice(shelves.indexOf(shelf) * 2, shelves.indexOf(shelf) * 2 + 2);
              return (
                <g key={shelf.id}>
                  {/* Shelf body */}
                  <rect x={shelf.x} y={shelf.y} width="140" height="90" rx="4" fill="white" stroke="#DDDDD8" strokeWidth="1.5"/>
                  {/* Shelf divider */}
                  <line x1={shelf.x} y1={shelf.y + 45} x2={shelf.x + 140} y2={shelf.y + 45} stroke="#EEEEEB" strokeWidth="1"/>
                  {/* Shelf label */}
                  <text x={shelf.x + 70} y={shelf.y - 6} textAnchor="middle" fill="#CCCCCC" fontSize="7" fontFamily="'JetBrains Mono',monospace" letterSpacing="2">{shelf.label}</text>

                  {/* Items on shelf */}
                  {shelfItems.map((item, idx) => {
                    const isSelected = selectedObj?.id === item.id;
                    const col = statusColors[item.status];
                    const iy = shelf.y + 8 + idx * 40;
                    return (
                      <g key={item.id} onClick={() => setSelectedObj(item)} style={{ cursor: "pointer" }}>
                        <rect x={shelf.x + 8} y={iy} width="124" height="28" rx="3"
                          fill={isSelected ? "#F0F8EE" : "white"}
                          stroke={isSelected ? "#4F7942" : "#EAEAE6"} strokeWidth={isSelected ? 1.5 : 1}/>
                        <circle cx={shelf.x + 18} cy={iy + 14} r="4" fill={col}/>
                        <text x={shelf.x + 28} y={iy + 10} fill="#666" fontSize="6.5" fontFamily="'JetBrains Mono',monospace">{item.id}</text>
                        <text x={shelf.x + 28} y={iy + 21} fill="#222" fontSize="7" fontFamily="'JetBrains Mono',monospace">{item.name.slice(0, 18)}{item.name.length > 18 ? "…" : ""}</text>
                        {item.hazard && <text x={shelf.x + 112} y={iy + 10} fill="#D97706" fontSize="8">⚠</text>}
                        {/* Route guide line */}
                        {showRoute && isSelected && (
                          <line x1={shelf.x + 70} y1={iy + 28} x2="280" y2="310" stroke="#4F7942" strokeWidth="1.5" strokeDasharray="4 2" opacity="0.6"/>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* RazBot in room */}
            <g transform="translate(280, 300)">
              <circle r="10" fill="#4F7942" opacity="0.15"/>
              <circle r="6" fill="#4F7942"/>
              <circle r="6" fill="none" stroke="#4F7942" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="6;16;6" dur="3s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.5;0;0.5" dur="3s" repeatCount="indefinite"/>
              </circle>
              <text y="3" textAnchor="middle" fill="white" fontSize="5" fontFamily="'JetBrains Mono',monospace">RZ</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Inspector panel */}
      <div className="col-span-4 space-y-4">
        {selectedObj ? (
          <div className="bento-card rounded-2xl p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-1">
              <Label>Inspector Panel</Label>
              <span className="font-mono text-[9px] px-2 py-0.5 rounded-full" style={{ background: statusColors[selectedObj.status] + "20", color: statusColors[selectedObj.status] }}>
                {statusLabel[selectedObj.status].label}
              </span>
            </div>
            <p className="font-display text-xl font-light mt-1 leading-snug">{selectedObj.name}</p>
            <div className="mt-4 space-y-2.5">
              {[
                { k: "ID", v: selectedObj.id }, { k: "Category", v: selectedObj.category },
                { k: "Location", v: selectedObj.location },
                { k: "Stock", v: `${selectedObj.available} / ${selectedObj.total}` },
                { k: "Hazardous", v: selectedObj.hazard ? "Yes" : "No" },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between items-center">
                  <Label>{k}</Label>
                  <span className="font-mono text-xs text-[#111]">{v}</span>
                </div>
              ))}
            </div>

            {/* Stock bar */}
            <div className="mt-4">
              <div className="h-1.5 bg-[#E8E8E8] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{
                  width: `${(selectedObj.available / selectedObj.total) * 100}%`,
                  background: statusColors[selectedObj.status],
                }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-5">
              <button onClick={() => setShowScanModal(true)} className="py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg bg-[#111] text-white hover:bg-[#222] transition-colors col-span-2">
                Virtual Scanner
              </button>
              <button onClick={() => setShowRoute(r => !r)} className={`py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg border transition-all ${showRoute ? "bg-[#D4E8CF] border-[#4F7942] text-[#4F7942]" : "border-[#E2E2E2] text-[#888] hover:border-[#111]"}`}>
                {showRoute ? "Hide Route" : "Show Route"}
              </button>
              <button className="py-2.5 font-mono text-[10px] uppercase tracking-widest rounded-lg border border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111] transition-all">
                Reserve
              </button>
            </div>
          </div>
        ) : (
          <div className="bento-card rounded-2xl p-8 flex flex-col items-center justify-center gap-2" style={{ minHeight: 200 }}>
            <p className="font-mono text-[11px] text-[#AAAAAA] tracking-widest uppercase">Click an item on the map</p>
            <p className="font-mono text-[10px] text-[#CCCCCC]">Inspector panel will appear here</p>
          </div>
        )}

        {/* Room summary */}
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Room Summary — {room}</Label>
          <div className="space-y-2">
            {Object.entries({ available: "Available", low: "Low Stock", out: "Out of Stock", maintenance: "Maintenance" }).map(([k, v]) => {
              const count = roomItems.filter(i => i.status === k).length;
              return (
                <div key={k} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: statusColors[k] }} />
                    <Label>{v}</Label>
                  </div>
                  <span className="font-mono text-xs text-[#111]">{count}</span>
                </div>
              );
            })}
            <div className="border-t border-[#F0F0F0] pt-2 flex justify-between">
              <Label>Total in room</Label>
              <span className="font-mono text-xs text-[#111]">{roomItems.length}</span>
            </div>
          </div>
        </div>

        {/* All items in room */}
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Items in {room}</Label>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {roomItems.length === 0 ? (
              <p className="font-mono text-[10px] text-[#AAAAAA] uppercase tracking-widest">No items found</p>
            ) : roomItems.map(item => (
              <button key={item.id} onClick={() => setSelectedObj(item)}
                className={`w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all ${selectedObj?.id === item.id ? "bg-[#F0F8EE]" : "hover:bg-[#F8F8F6]"}`}>
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: statusColors[item.status] }} />
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[11px] text-[#111] truncate">{item.name}</p>
                  <Label>{item.id}</Label>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Virtual Scanner Modal */}
      {showScanModal && selectedObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E2E2E2] shadow-2xl p-6 w-full max-w-sm mx-4">
            <div className="flex items-center justify-between mb-4">
              <Label>Virtual Scanner — Emulator</Label>
              <button onClick={() => setShowScanModal(false)} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#F4F4F2] font-mono text-[#888] text-xs">✕</button>
            </div>
            <p className="font-display text-xl font-light mb-4">{selectedObj.name}</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {(["Pick Up", "Return", "Log Usage"] as const).map(action => (
                <button key={action} onClick={() => {
                  toast(`Virtual ${action} processed for ${selectedObj.id}`, "success");
                  setShowScanModal(false);
                }} className="py-3 font-mono text-[10px] uppercase tracking-widest rounded-xl border border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111] transition-all">
                  {action}
                </button>
              ))}
            </div>
            <p className="font-mono text-[10px] text-[#AAA] text-center">Emulator mode — actions are simulated</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Security ─────────────────────────────────────────────────────────────────

function Security() {
  const [activeCamera, setActiveCamera] = useState<Camera>(cameras[0]);

  return (
    <div className="animate-slide-up grid grid-cols-12 gap-4 p-6 h-full overflow-y-auto">
      <div className="col-span-12 flex items-end justify-between border-b border-[#E2E2E2] pb-5">
        <div><Label>Live Security Monitor</Label><h2 className="font-display text-4xl font-light mt-1">Laboratory Surveillance</h2></div>
        <div className="flex items-center gap-4">
          {cameras.some(c => c.status === "alert") && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 status-online" />
              <span className="font-mono text-[11px] text-amber-700 tracking-wider uppercase">{cameras.filter(c => c.status === "alert").length} Alert</span>
            </div>
          )}
          <div className="flex items-center gap-2 bg-[#F0F0EE] rounded-full px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-[#4F7942] status-online" />
            <span className="font-mono text-[11px] text-[#555] tracking-wider uppercase">{cameras.filter(c => c.status === "live").length} Live</span>
          </div>
        </div>
      </div>

      <div className="col-span-8">
        <div className="relative rounded-2xl overflow-hidden" style={{ background: "#0A0A0A", aspectRatio: "16/9" }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(79,121,66,0.05) 2px, rgba(79,121,66,0.05) 4px)" }} />
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 opacity-10">{Array.from({length:12}).map((_,i)=><div key={i} className="border border-[#4F7942]"/>)}</div>
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2"><span className="w-1.5 h-1.5 rounded-full bg-[#C0392B] status-online"/><span className="font-mono text-[10px] text-white tracking-widest uppercase">REC</span></div>
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2"><span className="font-mono text-[10px] text-[#888] tracking-widest uppercase">{activeCamera.id} — {activeCamera.label}</span></div>
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2"><span className="font-mono text-[10px] text-[#888] tracking-widest">{new Date().toLocaleTimeString()}</span></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            {activeCamera.status === "offline" ? (
              <div className="text-center"><p className="font-mono text-[11px] text-[#555] tracking-widest uppercase">Signal Lost</p><p className="font-mono text-[10px] text-[#333] mt-2">Attempting reconnection…</p></div>
            ) : activeCamera.status === "alert" ? (
              <div className="text-center animate-fade-in">
                <div className="w-16 h-16 border-2 border-amber-500 rounded-full flex items-center justify-center mx-auto mb-3"><span className="font-mono text-2xl text-amber-500">!</span></div>
                <p className="font-mono text-[11px] text-amber-500 tracking-widest uppercase">{activeCamera.alert}</p>
              </div>
            ) : (
              <div className="opacity-30 text-center">
                <svg viewBox="0 0 400 200" width="400" height="200">
                  <rect x="50" y="80" width="120" height="90" fill="none" stroke="#4F7942" strokeWidth="0.5"/>
                  <rect x="200" y="60" width="80" height="110" fill="none" stroke="#4F7942" strokeWidth="0.5"/>
                  <rect x="310" y="100" width="60" height="70" fill="none" stroke="#4F7942" strokeWidth="0.5"/>
                  <line x1="0" y1="170" x2="400" y2="170" stroke="#4F7942" strokeWidth="0.5"/>
                  <text x="200" y="190" textAnchor="middle" fill="#4F7942" fontSize="8" fontFamily="monospace" letterSpacing="3">LIVE FEED — {activeCamera.zone}</text>
                </svg>
              </div>
            )}
          </div>
          {["top-3 left-3","top-3 right-3","bottom-3 left-3","bottom-3 right-3"].map((pos, i) => (
            <div key={i} className={`absolute ${pos} w-5 h-5`}>
              <svg viewBox="0 0 20 20" className="w-full h-full">
                <polyline points={i%2===0?(i<2?"10,2 2,2 2,10":"2,10 2,18 10,18"):(i<2?"10,2 18,2 18,10":"18,10 18,18 10,18")} fill="none" stroke="#4F7942" strokeWidth="1.5"/>
              </svg>
            </div>
          ))}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2"><span className="font-mono text-[10px] text-[#888] tracking-widest uppercase">{activeCamera.zone} · 1920×1080</span></div>
            <div className={`px-3 py-2 rounded-lg font-mono text-[10px] tracking-widest uppercase ${activeCamera.status==="alert"?"bg-amber-900/60 text-amber-400":activeCamera.status==="offline"?"bg-black/60 text-[#555]":"bg-black/60 text-[#4F7942]"}`}>{activeCamera.status}</div>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-2 mt-4">
          {cameras.map(cam => (
            <button key={cam.id} onClick={() => setActiveCamera(cam)}
              className={`relative rounded-xl overflow-hidden transition-all duration-200 ${activeCamera.id===cam.id?"ring-2 ring-[#4F7942]":"opacity-60 hover:opacity-90"}`}
              style={{ background: "#0A0A0A", aspectRatio: "16/9" }}>
              <div className="absolute inset-0 flex items-center justify-center">{cam.status==="offline"?<span className="font-mono text-[8px] text-[#333] tracking-wider uppercase">Offline</span>:<div className="w-4 h-4 border border-[#4F7942] opacity-40 rounded-sm"/>}</div>
              <div className="absolute bottom-1 left-1 right-1"><span className="font-mono text-[7px] text-[#555] tracking-wider truncate block">{cam.id}</span></div>
              {cam.status==="alert"&&<div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500 status-online"/>}
            </button>
          ))}
        </div>
      </div>

      <div className="col-span-4 space-y-4">
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Camera Index</Label>
          <div className="space-y-2">
            {cameras.map(cam => (
              <button key={cam.id} onClick={() => setActiveCamera(cam)} className={`w-full text-left p-3 rounded-lg transition-all duration-150 ${activeCamera.id===cam.id?"bg-[#F0F0EE]":"hover:bg-[#F8F8F6]"}`}>
                <div className="flex items-center gap-2.5">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cam.status==="live"?"bg-[#4F7942]":cam.status==="alert"?"bg-amber-500 status-online":"bg-[#888]"}`}/>
                  <div className="flex-1 min-w-0"><p className="font-mono text-xs text-[#111] truncate">{cam.label}</p><Label className="truncate">{cam.zone} · {cam.id}</Label></div>
                  <span className={`font-mono text-[9px] uppercase tracking-wider ${cam.status==="alert"?"text-amber-600":cam.status==="offline"?"text-[#888]":"text-[#4F7942]"}`}>{cam.status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Safety & Hazard Log</Label>
          <div className="space-y-3">
            {[{ t: "14:21:07", msg: "Biosafety room access — unverified badge", level: "warn" }, { t: "13:55:44", msg: "Chemical storage temp variance +2°C", level: "info" }, { t: "13:12:18", msg: "PPE compliance check passed — Zone B", level: "ok" }, { t: "12:08:01", msg: "Spill protocol trigger — false positive", level: "info" }].map(({ t, msg, level }) => (
              <div key={t} className="flex gap-3">
                <div className={`w-0.5 self-stretch rounded-full flex-shrink-0 ${level==="warn"?"bg-amber-400":level==="ok"?"bg-[#4F7942]":"bg-[#D0D0D0]"}`}/>
                <div><Label className={level==="warn"?"text-amber-600":""}>{t}</Label><p className="text-xs text-[#333] mt-0.5 leading-relaxed">{msg}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function Navigation() {
  const [activeTask, setActiveTask] = useState<NavTask>(navTasks[0]);
  const [robotX, setRobotX] = useState(180);
  const [robotY, setRobotY] = useState(120);
  const [speed, setSpeed] = useState(0.4);
  const [paused, setPaused] = useState(false);
  const toast = useContext(ToastCtx);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setRobotX(x => Math.max(60, Math.min(520, x + (Math.random() - 0.5) * 2)));
      setRobotY(y => Math.max(30, Math.min(210, y + (Math.random() - 0.5) * 1)));
    }, 800);
    return () => clearInterval(interval);
  }, [paused]);

  const waypoints = [{ x: 180, y: 120 }, { x: 280, y: 80 }, { x: 380, y: 120 }, { x: 440, y: 160 }];

  return (
    <div className="animate-slide-up grid grid-cols-12 gap-4 p-6 h-full overflow-y-auto">
      <div className="col-span-12 flex items-end justify-between border-b border-[#E2E2E2] pb-5">
        <div><Label>Autonomous Navigation</Label><h2 className="font-display text-4xl font-light mt-1">Route Control Hub</h2></div>
        <div className="flex items-center gap-3">
          <div className="bento-card rounded-full px-5 py-2.5 flex items-center gap-2"><StatusDot status="online"/><span className="font-mono text-[11px] text-[#111] tracking-widest uppercase">Navigating</span></div>
          <button onClick={() => { setPaused(p => !p); toast(paused ? "RazBot resumed." : "RazBot paused.", "info"); }}
            className={`font-mono text-[11px] uppercase tracking-widest px-5 py-2.5 rounded-full border transition-all duration-200 ${paused?"bg-[#4F7942] text-white border-[#4F7942]":"border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111]"}`}>
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>

      <div className="col-span-8 bento-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <Label>Floor Plan — Live Navigation View</Label>
          <div className="flex items-center gap-4">
            {[{ col:"#4F7942", lbl:"Route"},{col:"#4F7942",lbl:"RazBot"},{col:"#111",lbl:"Waypoint"}].map(({ col, lbl }, i) => (
              <div key={lbl} className="flex items-center gap-1.5">
                {i===0?<span className="w-3 h-px block" style={{background:col}}/>:<span className="w-2 h-2 rounded-full" style={{background:col}}/>}
                <Label>{lbl}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="relative rounded-xl bg-[#F4F4F1] border border-[#E2E2E2] overflow-hidden" style={{ height: 340 }}>
          <svg viewBox="0 0 600 260" className="w-full h-full">
            <rect x="10" y="10" width="580" height="240" rx="6" fill="#F9F9F7" stroke="#E0E0DC" strokeWidth="1"/>
            {[{x:20,y:20,w:150,h:100,t:"Zone A\nBiosafety"},{x:180,y:20,w:140,h:100,t:"Zone B\nChemicals"},{x:330,y:20,w:120,h:100,t:"Zone C\nStorage"},{x:460,y:20,w:130,h:100,t:"Zone D\nCryo"},{x:20,y:140,w:180,h:100,t:"Zone E\nRazBot Dock"},{x:210,y:140,w:180,h:100,t:"Zone F\nSpecimens"},{x:400,y:140,w:190,h:100,t:"Zone G\nAnalysis"}].map(({x,y,w,h,t})=>(
              <g key={t}>
                <rect x={x} y={y} width={w} height={h} fill="white" stroke="#E2E2DF" strokeWidth="1" rx="3"/>
                {t.split("\n").map((line,i)=><text key={i} x={x+w/2} y={y+h/2+(i-0.5)*12} textAnchor="middle" fill="#CCCCCC" fontSize="8" fontFamily="'JetBrains Mono',monospace" letterSpacing="2">{line}</text>)}
              </g>
            ))}
            <rect x="10" y="118" width="580" height="24" fill="#EDEDE9" stroke="none"/>
            <polyline points={waypoints.map(w=>`${w.x},${w.y}`).join(" ")} fill="none" stroke="#4F7942" strokeWidth="2" strokeDasharray="8 4" className="route-path"/>
            {waypoints.slice(1).map(({x,y},i)=>(
              <g key={i}><circle cx={x} cy={y} r="5" fill="none" stroke="#111" strokeWidth="1.5"/><circle cx={x} cy={y} r="2" fill="#111"/></g>
            ))}
            <g style={{ transition: "transform 0.8s ease" }} transform={`translate(${robotX}, ${robotY})`}>
              <circle r="14" fill="#4F7942" opacity="0.12"/>
              <circle r="8" fill="#4F7942"/>
              <circle r="8" fill="none" stroke="#4F7942" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="8;20;8" dur="2.5s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.5;0;0.5" dur="2.5s" repeatCount="indefinite"/>
              </circle>
              <text y="4" textAnchor="middle" fill="white" fontSize="7" fontFamily="'JetBrains Mono',monospace">RZ</text>
            </g>
          </svg>
        </div>
        <div className="flex items-center gap-6 mt-5">
          <Label>Navigation Speed</Label>
          <div className="flex items-center gap-3 flex-1">
            <input type="range" min={0.1} max={1.0} step={0.1} value={speed} onChange={e=>setSpeed(parseFloat(e.target.value))} className="flex-1 accent-[#4F7942]"/>
            <span className="font-mono text-xs text-[#111] w-14">{(speed*100).toFixed(0)} cm/s</span>
          </div>
        </div>
      </div>

      <div className="col-span-4 space-y-4">
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Task Queue</Label>
          <div className="space-y-2">
            {navTasks.map(task=>(
              <button key={task.id} onClick={()=>setActiveTask(task)}
                className={`w-full text-left p-3.5 rounded-xl transition-all duration-150 ${activeTask.id===task.id?"bg-[#111] text-white":"bg-[#F8F8F6] hover:bg-[#F0F0EE]"}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-full ${task.status==="active"?(activeTask.id===task.id?"bg-[#4F7942] text-white":"bg-[#D4E8CF] text-[#4F7942]"):task.status==="complete"?(activeTask.id===task.id?"bg-white/20 text-white/70":"bg-[#F0F0EE] text-[#888]"):(activeTask.id===task.id?"bg-white/20 text-white/70":"bg-[#F0F0EE] text-[#888]")}`}>{task.status}</span>
                  <span className={`font-mono text-[9px] ${activeTask.id===task.id?"text-white/50":"text-[#888]"}`}>{task.id}</span>
                </div>
                <p className={`text-xs font-medium truncate ${activeTask.id===task.id?"text-white":"text-[#111]"}`}>{task.destination}</p>
                <div className="flex gap-4 mt-1">
                  <Label className={activeTask.id===task.id?"text-white/40":""}>{task.distance}</Label>
                  <Label className={activeTask.id===task.id?"text-white/40":""}>ETA {task.eta}</Label>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">RazBot Telemetry</Label>
          <div className="space-y-3">
            {[{ label:"Position",value:`(${robotX.toFixed(1)}, ${robotY.toFixed(1)})`},{label:"Heading",value:"047°"},{label:"Velocity",value:`${(speed*100).toFixed(0)} cm/s`},{label:"Obstacle Clear",value:"1.8m"},{label:"LIDAR Range",value:"360° / 4m"},{label:"IMU Status",value:"Calibrated"}].map(({label,value})=>(
              <div key={label} className="flex justify-between items-center"><Label>{label}</Label><span className="font-mono text-xs text-[#111]">{value}</span></div>
            ))}
          </div>
        </div>
        <div className="bento-card rounded-2xl p-5">
          <Label className="mb-3 block">Quick Commands</Label>
          <div className="grid grid-cols-2 gap-2">
            {[{label:"E-Stop",danger:true},{label:"Return Home",danger:false},{label:"Clear Queue",danger:false},{label:"Diagnostics",danger:false}].map(({label,danger})=>(
              <button key={label} onClick={()=>toast(`${label} command sent to RazBot.`, danger?"error":"info")}
                className={`py-3 font-mono text-[10px] uppercase tracking-widest rounded-lg border transition-all duration-200 ${danger?"border-red-200 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600":"border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111]"}`}>{label}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Admin ────────────────────────────────────────────────────────────────────

function Admin({ onNavigate }: { onNavigate: (s: Section) => void }) {
  const toast = useContext(ToastCtx);
  const [tab, setTab] = useState<"stock" | "safety" | "history" | "users" | "audit">("stock");
  const [aiGuardMode, setAiGuardMode] = useState(false);

  const tabs = ["stock", "safety", "history", "users", "audit"] as const;

  return (
    <div className="animate-slide-up p-6 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-end justify-between border-b border-[#E2E2E2] pb-5 mb-6">
        <div><Label>Administration</Label><h2 className="font-display text-4xl font-light mt-1">Admin Console</h2></div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 rounded-full px-4 py-2 border transition-all ${aiGuardMode ? "bg-[#111] border-[#111]" : "border-[#E2E2E2]"}`}>
            <span className={`w-2 h-2 rounded-full ${aiGuardMode ? "bg-amber-400 status-online" : "bg-[#888]"}`} />
            <span className={`font-mono text-[11px] tracking-widest uppercase ${aiGuardMode ? "text-white" : "text-[#888]"}`}>AI Night Guard</span>
            <button onClick={() => { setAiGuardMode(m => !m); toast(aiGuardMode ? "AI Guard mode deactivated." : "AI Guard mode activated — RazBot now patrolling.", aiGuardMode ? "info" : "success"); }}
              className={`ml-1 w-8 h-4 rounded-full transition-all duration-300 relative ${aiGuardMode ? "bg-amber-400" : "bg-[#DDD]"}`}>
              <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all duration-300 ${aiGuardMode ? "left-4" : "left-0.5"}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Summary stat cards — clickable */}
      <div className="grid grid-cols-7 gap-3 mb-6">
        {adminStats.map(({ label, value, sub, alert, section }) => (
          <button key={label} onClick={() => section ? onNavigate(section) : undefined}
            className={`bento-card text-left rounded-xl p-4 transition-all hover:shadow-sm ${alert && Number(value) > 0 ? "border-red-200 hover:border-red-400" : "hover:border-[#4F7942]"}`}>
            <p className={`font-display text-3xl font-light ${alert && Number(value) > 0 ? "text-red-600" : "text-[#111]"}`}>{value}</p>
            <p className="font-mono text-[10px] text-[#111] uppercase tracking-widest mt-1">{label}</p>
            <Label className="mt-1 block">{sub}</Label>
            {alert && Number(value) > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-400 status-online mt-2 block" />}
          </button>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 mb-5 border-b border-[#E2E2E2] pb-4">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${tab===t?"bg-[#111] text-white border-[#111]":"text-[#888] border-[#E2E2E2] hover:border-[#888] hover:text-[#111]"}`}>{t}</button>
        ))}
      </div>

      {/* Stock table */}
      {tab === "stock" && (
        <div className="bento-card rounded-2xl overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between p-5 border-b border-[#F0F0F0]">
            <Label>Inventory Stock Management</Label>
            <button onClick={() => toast("Stock adjustment modal would open here.", "info")} className="font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded-lg bg-[#111] text-white hover:bg-[#222] transition-colors">+ Adjust Stock</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#F0F0F0]">
                  {["ID", "Name", "Category", "Location", "Available", "Total", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-5 py-3"><Label>{h}</Label></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => {
                  const s = statusLabel[item.status];
                  return (
                    <tr key={item.id} className="border-b border-[#F8F8F8] hover:bg-[#FAFAF8] transition-colors">
                      <td className="px-5 py-3 font-mono text-xs text-[#888]">{item.id}</td>
                      <td className="px-5 py-3 font-mono text-xs text-[#111]">{item.name}</td>
                      <td className="px-5 py-3"><span className="font-mono text-[9px] px-2 py-0.5 rounded-full border" style={{ color: categoryColor[item.category], borderColor: categoryColor[item.category] + "40", background: categoryColor[item.category] + "10" }}>{item.category}</span></td>
                      <td className="px-5 py-3 font-mono text-xs text-[#888]">{item.location}</td>
                      <td className="px-5 py-3 font-mono text-xs text-[#111]">{item.available}</td>
                      <td className="px-5 py-3 font-mono text-xs text-[#888]">{item.total}</td>
                      <td className="px-5 py-3"><span className="font-mono text-[9px] px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.text }}>{s.label}</span></td>
                      <td className="px-5 py-3">
                        <button onClick={() => toast(`Stock history loaded for ${item.id}`, "info")} className="font-mono text-[9px] uppercase tracking-widest text-[#888] hover:text-[#4F7942] transition-colors">History</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Safety events */}
      {tab === "safety" && (
        <div className="animate-fade-in space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Robot Camera Stream */}
            <div className="bento-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Label>Robot Camera Stream</Label>
                <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#4F7942] status-online"/><Label className="text-[#4F7942]">Live</Label></div>
              </div>
              <div className="relative rounded-xl overflow-hidden flex items-center justify-center" style={{ height: 180, background: "#0D0D0D" }}>
                <div className="opacity-30 text-center">
                  <svg viewBox="0 0 300 150" width="300" height="150">
                    <rect x="30" y="30" width="80" height="90" fill="none" stroke="#4F7942" strokeWidth="0.5"/>
                    <circle cx="200" cy="75" r="40" fill="none" stroke="#4F7942" strokeWidth="0.5"/>
                    <line x1="0" y1="120" x2="300" y2="120" stroke="#4F7942" strokeWidth="0.5"/>
                    <text x="150" y="140" textAnchor="middle" fill="#4F7942" fontSize="7" fontFamily="monospace" letterSpacing="3">RZ-01 CAM · {aiGuardMode?"GUARD":"NORMAL"}</text>
                  </svg>
                </div>
                {aiGuardMode && (
                  <div className="absolute top-3 right-3 bg-amber-900/80 rounded-lg px-3 py-1.5">
                    <span className="font-mono text-[9px] text-amber-400 uppercase tracking-widest">AI Guard Active</span>
                  </div>
                )}
              </div>
            </div>

            {/* Damage reports */}
            <div className="bento-card rounded-2xl p-6">
              <Label className="mb-3 block">Damage Reports</Label>
              <div className="space-y-3">
                {[{ id: "DMG-014", item: "Centrifuge 5430R", reporter: "Dr. Yuki Tanaka", severity: "Minor", date: "2026-08-27", status: "Pending" }].map(r => (
                  <div key={r.id} className="border border-[#F0F0F0] rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center"><Label>{r.id} · {r.date}</Label><span className="font-mono text-[9px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 uppercase">{r.status}</span></div>
                    <p className="font-mono text-xs text-[#111]">{r.item}</p>
                    <div className="flex gap-3"><Label>Reporter: {r.reporter}</Label><Label>Severity: {r.severity}</Label></div>
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => toast(`Damage report ${r.id} marked as resolved.`, "success")} className="font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-lg bg-[#4F7942] text-white hover:opacity-90 transition-opacity">Resolve</button>
                      <button className="font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-lg border border-[#E2E2E2] text-[#888] hover:border-[#111] hover:text-[#111] transition-all">Detail</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bento-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#F0F0F0]"><Label>Safety Event Log</Label></div>
            <div className="divide-y divide-[#F0F0F0]">
              {[
                { id: "EVT-022", type: "Access Violation", zone: "Zone B", sensor: "Badge Reader", severity: "High", time: "14:21:07", detail: "Unregistered badge attempted entry to Biosafety Cabinet room" },
                { id: "EVT-021", type: "Temp Variance", zone: "Zone C", sensor: "Thermocouple", severity: "Medium", time: "13:55:44", detail: "Chemical storage temperature rose to 23.4°C (+2.4°C above threshold)" },
                { id: "EVT-020", type: "Motion Detected", zone: "Corridor", sensor: "PIR Sensor", severity: "Low", time: "12:08:01", detail: "Motion during off-hours — confirmed RazBot patrol pass" },
              ].map(({ id, type, zone, sensor, severity, time, detail }) => (
                <div key={id} className="flex items-start gap-4 px-5 py-4 hover:bg-[#FAFAF8] transition-colors">
                  <div className="flex-shrink-0 w-20">
                    <Label className={severity === "High" ? "text-red-500" : severity === "Medium" ? "text-amber-500" : ""}>{severity}</Label>
                    <p className="font-mono text-[10px] text-[#888] mt-0.5">{time}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-mono text-xs text-[#111] font-medium">{type} — {zone}</p>
                    <p className="text-xs text-[#888] mt-0.5">{detail}</p>
                    <Label className="mt-1">{id} · {sensor}</Label>
                  </div>
                  <button onClick={() => toast(`Detail view opened for ${id}`, "info")} className="font-mono text-[9px] uppercase tracking-widest text-[#888] hover:text-[#4F7942] transition-colors flex-shrink-0">Review</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {tab === "history" && (
        <div className="bento-card rounded-2xl overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-[#F0F0F0]"><Label>Rental & Return History</Label></div>
          <div className="divide-y divide-[#F0F0F0]">
            {[
              { id: "RNT-2803", user: "Dr. Park Jihoon", item: "Safety Goggles Class B", action: "Overdue Return", date: "2026-08-28 09:14", status: "Overdue" },
              { id: "RNT-2790", user: "Kim Soyeon", item: "TRIS Buffer pH 8.0", action: "Active Rental", date: "2026-08-26 11:00", status: "Active" },
              { id: "RNT-2778", user: "Dr. Lena Fischer", item: "Biosafety Cabinet Class II", action: "Reserved", date: "2026-08-25 15:30", status: "Reserved" },
              { id: "RNT-2760", user: "James Okafor", item: "Agarose Powder 500g", action: "Usage Logged", date: "2026-08-24 10:22", status: "Returned" },
              { id: "RNT-2741", user: "Dr. Yuki Tanaka", item: "Centrifuge 5430R", action: "Returned", date: "2026-08-23 17:08", status: "Returned" },
            ].map(({ id, user, item, action, date, status }) => (
              <div key={id} className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAFAF8] transition-colors">
                <Label className="w-20 flex-shrink-0">{id}</Label>
                <div className="flex-1"><p className="font-mono text-xs text-[#111]">{user}</p><Label>{item}</Label></div>
                <Label className="flex-shrink-0">{action}</Label>
                <Label className="flex-shrink-0">{date}</Label>
                <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full flex-shrink-0 ${status==="Active"?"bg-[#D4E8CF] text-[#4F7942]":status==="Overdue"?"bg-[#FEE2E2] text-[#DC2626]":status==="Reserved"?"bg-[#DBEAFE] text-[#2563EB]":"bg-[#F0F0EE] text-[#888]"}`}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users */}
      {tab === "users" && (
        <div className="bento-card rounded-2xl overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-[#F0F0F0]"><Label>Registered Members</Label></div>
          <div className="divide-y divide-[#F0F0F0]">
            {[
              { name: "Dr. Park Jihoon", email: "jihoon@example.com", role: "Researcher", rentals: 12, overdue: 1 },
              { name: "Kim Soyeon", email: "soyeon@example.com", role: "Student", rentals: 4, overdue: 0 },
              { name: "Dr. Lena Fischer", email: "lena@example.com", role: "PI", rentals: 28, overdue: 0 },
              { name: "James Okafor", email: "james@example.com", role: "Technician", rentals: 7, overdue: 0 },
              { name: "Dr. Yuki Tanaka", email: "yuki@example.com", role: "Researcher", rentals: 19, overdue: 0 },
            ].map(({ name, email, role, rentals, overdue }) => (
              <div key={email} className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAFAF8] transition-colors">
                <div className="w-8 h-8 rounded-full bg-[#F0F0EE] flex items-center justify-center font-mono text-xs text-[#888]">{name[0]}{name.split(" ").slice(-1)[0][0]}</div>
                <div className="flex-1"><p className="font-mono text-xs text-[#111]">{name}</p><Label>{email}</Label></div>
                <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-[#F0F0EE] text-[#888]">{role}</span>
                <Label>{rentals} rentals</Label>
                {overdue > 0 && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626]">{overdue} overdue</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit */}
      {tab === "audit" && (
        <div className="bento-card rounded-2xl overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-[#F0F0F0]"><Label>System Audit Log</Label></div>
          <div className="divide-y divide-[#F0F0F0]">
            {[
              { ts: "2026-08-29 14:22:08", actor: "system", action: "UPDATE", table: "rentals", detail: "RNT-2841 state → rented" },
              { ts: "2026-08-29 14:19:43", actor: "Kim Soyeon", action: "CREATE", table: "rentals", detail: "New reservation EQ-001" },
              { ts: "2026-08-29 14:17:11", actor: "razbot-01", action: "UPDATE", table: "navigation", detail: "Obstacle event logged — Corridor B" },
              { ts: "2026-08-29 13:55:44", actor: "sensor-c1", action: "CREATE", table: "safety_events", detail: "EVT-021 temp variance detected" },
              { ts: "2026-08-29 13:12:18", actor: "admin", action: "UPDATE", table: "stock", detail: "EQ-004 stock adjusted +2 units (reason: returned)" },
              { ts: "2026-08-29 12:08:01", actor: "sensor-pir", action: "CREATE", table: "safety_events", detail: "EVT-020 motion detected in corridor" },
            ].map(({ ts, actor, action, table, detail }) => (
              <div key={ts + detail} className="flex items-center gap-4 px-5 py-3 hover:bg-[#FAFAF8] transition-colors">
                <Label className="flex-shrink-0 w-40">{ts}</Label>
                <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full flex-shrink-0 ${action==="CREATE"?"bg-[#D4E8CF] text-[#4F7942]":action==="UPDATE"?"bg-[#DBEAFE] text-[#2563EB]":"bg-[#FEE2E2] text-[#DC2626]"}`}>{action}</span>
                <Label className="flex-shrink-0">{table}</Label>
                <p className="font-mono text-xs text-[#888] flex-1 truncate">{detail}</p>
                <Label className="flex-shrink-0">{actor}</Label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AI Chatbot Widget ────────────────────────────────────────────────────────

interface ChatMsg { role: "user" | "bot"; text: string; cards?: InventoryItem[]; }

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "bot", text: "안녕하세요! 저는 LabBot AI입니다. 실험실 물품 검색, 재고 확인, 대여 안내를 도와드릴게요." },
  ]);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const toast = useContext(ToastCtx);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const botResponses: Array<{ keywords: string[]; text: string; cards?: InventoryItem[] }> = [
    { keywords: ["pcr", "thermocycler"], text: "PCR Thermocycler (EQ-001)는 현재 Lab A / Shelf 2에 2대 대여 가능합니다. 즉시 예약하시겠어요?", cards: inventory.filter(i => i.name.includes("PCR")) },
    { keywords: ["centrifuge", "원심분리"], text: "Centrifuge 5430R (EQ-002)은 현재 Dr. Yuki Tanaka님이 대여 중입니다. 재입고 알림을 신청하시겠어요?", cards: inventory.filter(i => i.name.includes("Centrifuge")) },
    { keywords: ["ppe", "글러브", "장갑", "glove", "goggle"], text: "현재 PPE 카테고리에 총 3종이 등록되어 있습니다. 장갑과 보호안경은 Safety Station 1에 있어요.", cards: inventory.filter(i => i.category === "PPE") },
    { keywords: ["hazard", "위험", "화학", "chemical", "reagent", "시약"], text: "주의 필요 물품 목록입니다. 취급 시 반드시 PPE를 착용하세요.", cards: inventory.filter(i => i.hazard) },
    { keywords: ["재고", "stock", "available", "available"], text: "현재 재고 부족 물품입니다. 관리자에게 문의하거나 재입고 알림을 신청하세요.", cards: inventory.filter(i => i.status === "low" || i.status === "out") },
  ];

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const lower = userMsg.toLowerCase();
      const match = botResponses.find(r => r.keywords.some(k => lower.includes(k)));
      if (match) {
        setMessages(m => [...m, { role: "bot", text: match.text, cards: match.cards }]);
      } else {
        setMessages(m => [...m, { role: "bot", text: `"${userMsg}"에 대한 정보를 찾고 있습니다. 물품명, 카테고리, 위치로 검색하시면 더 정확한 결과를 드릴 수 있어요. (예: "PCR", "시약", "Lab A")` }]);
      }
    }, 1200 + Math.random() * 600);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-105"
        style={{ background: open ? "#111" : "#4F7942" }}
      >
        {open ? (
          <span className="font-mono text-white text-sm">✕</span>
        ) : (
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M3 6C3 4.89543 3.89543 4 5 4H17C18.1046 4 19 4.89543 19 6V13C19 14.1046 18.1046 15 17 15H12L8 19V15H5C3.89543 15 3 14.1046 3 13V6Z" fill="white" fillOpacity="0.9"/>
          </svg>
        )}
        {/* Unread dot */}
        {!open && <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-amber-400 border-2 border-white status-online" />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-20 left-6 z-50 w-80 bg-white rounded-2xl border border-[#E2E2E2] shadow-2xl animate-slide-up flex flex-col overflow-hidden" style={{ height: 460 }}>
          {/* Chat header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[#F0F0F0]" style={{ background: "#111" }}>
            <div className="w-8 h-8 rounded-full bg-[#4F7942] flex items-center justify-center font-mono text-xs text-white">AI</div>
            <div>
              <p className="font-mono text-xs text-white">LabBot AI</p>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#4F7942] status-online" /><Label className="text-[#888]">Powered by Gemini</Label></div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] ${msg.role === "user" ? "order-1" : ""}`}>
                  <div className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${msg.role === "user" ? "bg-[#111] text-white rounded-tr-sm" : "bg-[#F4F4F1] text-[#111] rounded-tl-sm"}`}>
                    {msg.text}
                  </div>
                  {/* Recommendation cards */}
                  {msg.cards && msg.cards.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {msg.cards.slice(0, 3).map(item => (
                        <div key={item.id} className="bg-white border border-[#E2E2E2] rounded-xl px-3 py-2.5 flex items-center gap-3">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.status === "available" ? "#4F7942" : item.status === "low" ? "#D97706" : "#DC2626" }} />
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-[10px] text-[#111] truncate">{item.name}</p>
                            <Label>{item.id} · {item.available}/{item.total}</Label>
                          </div>
                          <button onClick={() => toast(`Reservation requested for ${item.name}`, "success")} className="font-mono text-[9px] uppercase tracking-widest px-2 py-1 rounded-lg bg-[#4F7942] text-white hover:opacity-90 transition-opacity flex-shrink-0">Reserve</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-[#F4F4F1] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                  {[0, 0.2, 0.4].map(d => (
                    <span key={d} className="w-1.5 h-1.5 rounded-full bg-[#888]" style={{ animation: `pulse-dot 1s ease-in-out ${d}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 px-3 py-3 border-t border-[#F0F0F0]">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="물품명, 카테고리, 위치 검색…"
              className="flex-1 font-mono text-xs text-[#111] outline-none placeholder:text-[#CCC] border border-[#E2E2E2] rounded-xl px-3 py-2.5 focus:border-[#4F7942] transition-colors"
            />
            <button onClick={handleSend} className="w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center transition-all" style={{ background: input.trim() ? "#4F7942" : "#F0F0EE" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M13 7L1 1L5 7L1 13L13 7Z" fill={input.trim() ? "white" : "#CCC"}/></svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

const NAV: { id: Section; label: string; index: string }[] = [
  { id: "dashboard",   label: "Dashboard",   index: "01" },
  { id: "items",       label: "Items",        index: "02" },
  { id: "mypage",      label: "My Page",      index: "03" },
  { id: "virtuallab",  label: "Virtual Lab",  index: "04" },
  { id: "security",    label: "Security",     index: "05" },
  { id: "navigation",  label: "Navigation",   index: "06" },
  { id: "admin",       label: "Admin",        index: "07" },
];

function AppShell() {
  const [active, setActive] = useState<Section>("dashboard");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const sectionMap: Record<Section, React.ReactNode> = {
    dashboard: <Dashboard onNavigate={setActive} />,
    items: <Items />,
    mypage: <MyPage />,
    virtuallab: <VirtualLab />,
    security: <Security />,
    navigation: <Navigation />,
    admin: <Admin onNavigate={setActive} />,
  };

  return (
    <div className="h-full flex flex-col" style={{ background: "#F9F9F9", fontFamily: "var(--font-body)" }}>
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3.5 border-b border-[#E2E2E2] bg-[#F9F9F9] z-10 flex-shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-light text-[#111]" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
              Raz<em className="text-[#4F7942]">Bot</em>
            </span>
            <span className="font-mono text-[9px] text-[#888] tracking-[0.2em] uppercase">Lab OS · v2.4.1</span>
          </div>
          <nav className="flex items-center gap-1">
            {NAV.map(({ id, label, index }) => (
              <button
                key={id}
                onClick={() => setActive(id)}
                className={`nav-item flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono text-[10px] tracking-widest uppercase transition-all duration-150 ${
                  active === id ? "bg-[#111] text-white" : "text-[#888] hover:text-[#111] hover:bg-[#EEEEEC]"
                }`}
              >
                <span className="opacity-40">{index}</span>
                {label}
                {id === "mypage" && myRentals.some(r => r.state === "overdue") && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 ml-0.5" />
                )}
                {id === "security" && cameras.some(c => c.status === "alert") && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 status-online ml-0.5" />
                )}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <StatusDot status="online" />
            <span className="font-mono text-[10px] text-[#888] tracking-widest uppercase">RazBot Online</span>
          </div>
          <span className="font-mono text-xs text-[#888]">{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#111] flex items-center justify-center font-mono text-[10px] text-white">DK</div>
            <div><p className="font-mono text-[10px] text-[#111]">Dr. Kim</p><Label>Admin</Label></div>
          </div>
        </div>
      </header>

      {/* Breadcrumb strip */}
      <div className="flex items-center px-6 py-2.5 border-b border-[#EEEEEB] bg-[#FAFAF8] flex-shrink-0">
        <span className="font-mono text-[10px] text-[#AAAAAA] tracking-[0.3em] uppercase">
          {NAV.find(n => n.id === active)?.index} — {NAV.find(n => n.id === active)?.label}
        </span>
        <div className="ml-auto flex items-center gap-4">
          <span className="font-mono text-[10px] text-[#CCCCCC]">Raspberry Pi 5 · ARM Cortex-A76 · 8GB</span>
          <span className="font-mono text-[10px] text-[#CCCCCC]">{time.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 overflow-hidden">
        <div key={active} className="h-full overflow-y-auto">{sectionMap[active]}</div>
      </main>

      {/* Floating AI chatbot */}
      <ChatWidget />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}
