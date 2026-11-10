import { Battery } from 'lucide-react';
import { useVehicle } from './VehicleProvider';
export default function BatteryIntelligence() {
  const { data: d } = useVehicle();
  const position = d ? Math.max(0, Math.min(100, (d.voltage - 11.8) / .8 * 100)) : 0;
  return <article className="panel !p-5">
    <div className="flex items-center justify-between"><h2 className="text-sm font-medium">Battery intelligence</h2><Battery size={16} className="text-violet-700"/></div>
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <div className="relative h-32 w-32 shrink-0"><svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-label="Reported battery level"><circle cx="60" cy="60" r="49" fill="none" stroke="#e4dcef" strokeWidth="7" strokeDasharray="3 4"/><circle cx="60" cy="60" r="49" fill="none" stroke="var(--electric)" strokeWidth="7" strokeDasharray={`${(d?.battery_percentage ?? 0) * 3.08} 308`} strokeLinecap="round" className="transition-all duration-300"/></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="instrument-number text-4xl font-semibold">{d?.battery_percentage ?? '—'}<span className="text-base text-violet-700">%</span></span><span className="mt-1 text-[8px] tracking-widest text-slate-600">REPORTED LEVEL</span></div></div>
      <div className="min-w-0 flex-1"><span className="text-[11px] text-slate-800">Nominal Pack Energy</span><p className="mt-1 text-[28px] font-semibold tracking-tight">≈28.9 <span className="text-sm font-normal text-violet-700">Wh</span></p><p className="text-[9px] leading-5 text-slate-600">≈28.9 Wh nominal · 11.1 V × 2.6 Ah</p><p className="mt-2 text-[9px] leading-4 text-amber-800/90">Available energy not calibrated from SOC</p></div>
    </div>
    <div className="mt-4 flex items-center justify-between text-[9px]"><span className="text-slate-600">VOLTAGE WINDOW · NOT SOC</span><span className="tabular-nums text-violet-700">{d?.voltage.toFixed(2) ?? '—'} V</span></div>
    <div className="relative mb-2 mt-3 h-2 rounded-full bg-violet-100"><div className="h-full rounded-full bg-violet-400/60 transition-all duration-300" style={{ width: `${position}%` }}/><div className="absolute -top-1 h-4 w-1 rounded bg-violet-100 shadow-[0_0_10px_#a78bfa] transition-all duration-300" style={{ left: `${Math.min(99, position)}%` }}/></div>
    <div className="flex justify-between gap-2 text-[9px]"><span className="text-amber-800">11.80 V · Reserve threshold</span><span className="text-slate-600">12.60 V · Full charge</span></div>
    <p className="mt-4 border-t border-violet-200/60 pt-3 text-[9px] leading-5 text-slate-600">3S Li-ion · 2.6 Ah / 2600 mAh<br/>MAIN → RESERVE ≤ 11.80 V · RESERVE → MAIN ≥ 12.00 V<br/>ESP32 hysteresis: 0.20 V. Reported level is not calibrated SOC.</p>
  </article>;
}
