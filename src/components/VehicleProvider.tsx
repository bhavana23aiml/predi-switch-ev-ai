import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { getVehicleSnapshot, Scenario, Snapshot } from '@/services/vehicleApi';

const VehicleContext = createContext<{
  data: Snapshot | null; history: Snapshot[]; scenario: Scenario; setScenario: (s: Scenario) => void;
  hardwareConnected: boolean | null; paused: boolean; setPaused: (p: boolean) => void;
  loading: boolean; refresh: () => Promise<void>; age: number; error: string | null;
}>(null!);
export function VehicleProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [scenario, setScenario] = useState<Scenario>('stable');
  const [hardwareConnected, setHardwareConnected] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const request = useRef<AbortController | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const fetchSnapshot = useCallback(async (sample: boolean) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    if (sample) setLoading(true);
    try {
      const result = await getVehicleSnapshot(scenario, { sample, signal: controller.signal });
      if (controller.signal.aborted) return;
      // Connectivity is authoritative even when the API returns stored telemetry.
      setHardwareConnected(result.hardware_connected);
      setError(null);
      if (result.hardware_connected && result.telemetry) {
        const next = result.telemetry;
        setData(next);
        setNow(Date.now());
        setHistory(h => h.at(-1)?.timestamp === next.timestamp ? h : [...h, next].slice(-120));
      }
    } catch (e) {
      if (!controller.signal.aborted) setError('Telemetry service unavailable. Hardware connectivity could not be refreshed.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [scenario]);
  useEffect(() => {
    void fetchSnapshot(true);
    // Connectivity checks continue while telemetry updates are paused or hardware is offline.
    const interval = setInterval(() => void fetchSnapshot(!pausedRef.current), 2500);
    return () => { clearInterval(interval); request.current?.abort(); };
  }, [fetchSnapshot]);
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, []);
  const refresh = async () => { if (hardwareConnected === true) await fetchSnapshot(true); };
  return <VehicleContext.Provider value={{ data, history, scenario, setScenario, hardwareConnected, paused, setPaused, loading, refresh, error, age: data ? Math.max(0, Math.floor((now - data.timestamp) / 1000)) : 0 }}>{children}</VehicleContext.Provider>;
}
export const useVehicle = () => useContext(VehicleContext);
