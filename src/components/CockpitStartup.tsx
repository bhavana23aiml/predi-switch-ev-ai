import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Check, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useVehicle } from './VehicleProvider';

const SESSION_KEY = 'prediswitch-startup-seen';
const EntranceContext = createContext<{ cockpitSeen: { current: boolean } }>(null!);
export function useCockpitEntrance() {
  const { cockpitSeen } = useContext(EntranceContext);
  const [first] = useState(() => !cockpitSeen.current);
  useEffect(() => { cockpitSeen.current = true; }, [cockpitSeen]);
  return first;
}
export default function CockpitStartup({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const { mode, hardwareConnected } = useVehicle();
  const cockpitSeen = useRef(false);
  const [phase, setPhase] = useState<'booting' | 'leaving' | 'reveal' | 'ready'>(() => {
    if (reduced) return 'ready';
    try { return sessionStorage.getItem(SESSION_KEY) ? 'ready' : 'booting'; }
    catch { return 'booting'; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Storage can be disabled in private previews. */ }
  }, []);
  useEffect(() => {
    if (reduced) { setPhase('ready'); return; }
    const delay = phase === 'booting' ? 1800 : phase === 'leaving' ? 300 : phase === 'reveal' ? 650 : null;
    if (delay === null) return;
    const timer = setTimeout(() => setPhase(phase === 'booting' ? 'leaving' : phase === 'leaving' ? 'reveal' : 'ready'), delay);
    return () => clearTimeout(timer);
  }, [phase, reduced]);
  const active = !reduced && (phase === 'booting' || phase === 'leaving');
  const contentRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const wasActive = useRef(active);
  useEffect(() => {
    if (wasActive.current && !active) {
      contentRef.current?.querySelector<HTMLElement>('#cockpit-heading')?.focus({ preventScroll: true });
    }
    wasActive.current = active;
  }, [active]);
  const demo = mode === 'demo';
  const unavailable = !demo && !hardwareConnected;
  const statuses = demo ? ['Vehicle telemetry simulation', 'AI prediction stack', 'Dual-battery energy model'] : ['ESP32 Connected', 'Blynk Telemetry Connected', 'AI Prediction Engine Ready'];
  return <EntranceContext.Provider value={{ cockpitSeen }}>
    <div ref={contentRef} className="startup-content" data-startup-phase={reduced ? 'ready' : phase} inert={active}>{children}</div>
    {active && <div role="dialog" aria-modal="true" aria-labelledby="startup-title" data-testid="startup-screen" onKeyDown={event => {
      if (event.key === 'Tab') { event.preventDefault(); skipRef.current?.focus(); }
      if (event.key === 'Escape') { event.preventDefault(); setPhase('reveal'); }
    }} className={`startup-screen ${phase === 'leaving' ? 'startup-leaving' : ''} ${unavailable ? 'startup-unavailable' : ''}`}>
      <Button ref={skipRef} autoFocus variant="ghost" className="absolute right-6 top-6 h-8 rounded-lg border border-violet-200/60 px-4 text-[10px] tracking-widest text-slate-600 hover:bg-white/5 hover:text-violet-900" onClick={() => setPhase('reveal')}>SKIP</Button>
      <div className="w-full max-w-lg px-7 text-center">
        <div className="startup-logo mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-current/25 bg-current/5"><Zap size={34} fill="currentColor"/></div>
        <h1 id="startup-title" className="startup-title text-3xl font-semibold tracking-tight sm:text-4xl">PrediSwitch-EV <span className="text-violet-700">AI</span></h1>
        <p className="startup-title mt-3 text-[10px] tracking-[.3em] text-slate-600">PREDICTIVE ENERGY INTELLIGENCE</p>
        <div className="startup-energy-line mx-auto my-7 h-px w-60 bg-current"/>
        <h2 className="startup-message text-xs font-medium tracking-[.17em]">{demo ? 'SIMULATION DRIVE MODE' : unavailable ? 'VEHICLE LINK UNAVAILABLE' : 'WELCOME TO INTELLIGENT DRIVE MODE'}</h2>
        <p className="startup-message mt-3 text-xs text-slate-600">{demo ? 'Predictive energy environment initialized' : unavailable ? 'Live energy intelligence paused' : 'Vehicle energy system ready'}</p>
        {unavailable ? <p className="mt-7 text-xs text-red-700">ESP32 is not connected to Blynk · LAST KNOWN DATA MODE</p> : <ul className="mx-auto mt-6 w-fit space-y-2 text-left text-[11px] text-slate-800">{statuses.map((text, i) => <li key={text} className="startup-check flex items-center gap-2" style={{ animationDelay: `${650 + i * 220}ms` }}><Check size={12} className={demo ? 'text-violet-700' : 'text-emerald-700'}/>{text}</li>)}</ul>}
        {!unavailable && <p className="startup-ready mt-7 text-[10px] tracking-[.2em]">{demo ? 'DEMO SYSTEM READY' : 'VEHICLE ENERGY SYSTEM READY'}</p>}
        {!demo && !unavailable && <p className="startup-ready mt-2 text-[10px] text-slate-600">Predictive monitoring initialized</p>}
      </div>
    </div>}
  </EntranceContext.Provider>;
}
