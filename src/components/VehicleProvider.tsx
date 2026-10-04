import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { getVehicleSnapshot, vehicleApi, AppMode, Scenario, Snapshot } from '@/services/vehicleApi';

const VehicleContext = createContext<{
  data: Snapshot | null; history: Snapshot[]; scenario: Scenario; setScenario: (s: Scenario) => void;
  mode: AppMode; hardwareConnected: boolean; telemetryAvailable: boolean | null; paused: boolean; setPaused: (p: boolean) => void;
  refreshState: 'idle' | 'analyzing' | 'updated'; loading: boolean; refresh: () => Promise<void>; age: number; error: string | null;
}>(null!);
export function VehicleProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [scenario, setScenario] = useState<Scenario>('stable');
  const [mode, setMode] = useState<AppMode>(vehicleApi.mode);
  const [hardwareConnected, setHardwareConnected] = useState(false);
  const [telemetryAvailable, setTelemetryAvailable] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [refreshState, setRefreshState] = useState<'idle' | 'analyzing' | 'updated'>('idle');
  const manualRefresh = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const request = useRef<AbortController | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const fetchSnapshot = useCallback(async (sample: boolean, refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    if (sample) setLoading(true);
    try {
      const result = await getVehicleSnapshot(scenario, { sample, refresh, signal: controller.signal });
      if (controller.signal.aborted) return false;
      setMode(result.mode);
      setHardwareConnected(result.hardware_connected);
      const available = result.mode === 'demo' ? result.simulation_connected === true : result.hardware_connected;
      setTelemetryAvailable(available);
      setError(null);
      if (available && result.telemetry) {
        const next = result.telemetry;
        setData(next);
        setNow(Date.now());
        const samples = await vehicleApi.getHistory({ scenario, signal: controller.signal });
        if (!controller.signal.aborted) setHistory(samples);
      }
      return available && !!result.telemetry && !controller.signal.aborted;
    } catch (e) {
      if (!controller.signal.aborted) setError('Telemetry service unavailable. Status could not be refreshed.');
      return false;
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [scenario]);
  useEffect(() => {
    setRefreshState('idle');
    void fetchSnapshot(true);
    // Connectivity checks continue while telemetry updates are paused or hardware is offline.
    const interval = setInterval(() => { if (!manualRefresh.current) void fetchSnapshot(!pausedRef.current); }, 2500);
    return () => { clearInterval(interval); request.current?.abort(); };
  }, [fetchSnapshot]);
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, []);
  useEffect(() => {
    if (refreshState !== 'updated') return;
    const timer = setTimeout(() => setRefreshState('idle'), 1000);
    return () => clearTimeout(timer);
  }, [refreshState]);
  const refresh = async () => {
    if (telemetryAvailable !== true || manualRefresh.current) return;
    manualRefresh.current = true;
    setRefreshState('analyzing');
    const success = await fetchSnapshot(true, true);
    manualRefresh.current = false;
    setRefreshState(success ? 'updated' : 'idle');
  };
  return <VehicleContext.Provider value={{ data, history, scenario, setScenario, mode, hardwareConnected, telemetryAvailable, paused, setPaused, loading, refreshState, refresh, error, age: data ? Math.max(0, Math.floor((now - data.timestamp) / 1000)) : 0 }}>{children}</VehicleContext.Provider>;
}
export const useVehicle = () => useContext(VehicleContext);
