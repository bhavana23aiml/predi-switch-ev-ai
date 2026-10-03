import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { getVehicleSnapshot, Scenario, Snapshot } from '@/services/vehicleApi';

const VehicleContext = createContext<{
  data: Snapshot | null; history: Snapshot[]; scenario: Scenario; setScenario: (s: Scenario) => void;
  paused: boolean; setPaused: (p: boolean) => void; loading: boolean; refresh: () => Promise<void>; age: number;
}>(null!);
export function VehicleProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [scenario, updateScenario] = useState<Scenario>('stable');
  const scenarioRef = useRef<Scenario>('stable');
  const busy = useRef(false);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  const setScenario = (s: Scenario) => { scenarioRef.current = s; updateScenario(s); };
  const refresh = useCallback(async () => {
    if (busy.current || scenarioRef.current === 'offline') return;
    busy.current = true; setLoading(true);
    const requested = scenarioRef.current;
    try {
      const result = await getVehicleSnapshot(requested);
      if (result && requested === scenarioRef.current) {
        setData(result); setNow(Date.now()); setHistory(h => [...h, result].slice(-120));
      }
    } finally { busy.current = false; setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [scenario, refresh]);
  useEffect(() => {
    const interval = setInterval(() => { if (!paused) void refresh(); }, 2500);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(interval); clearInterval(clock); };
  }, [paused, refresh]);
  return <VehicleContext.Provider value={{ data, history, scenario, setScenario, paused, setPaused, loading, refresh, age: data ? Math.max(0, Math.floor((now - data.timestamp) / 1000)) : 0 }}>{children}</VehicleContext.Provider>;
}
export const useVehicle = () => useContext(VehicleContext);
