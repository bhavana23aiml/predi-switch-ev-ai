import { useVehicle } from './VehicleProvider';

export function useSystemStatus() {
  const { mode, hardwareConnected, telemetryAvailable } = useVehicle();
  const demo = mode === 'demo';
  return {
    demo,
    label: demo ? 'DEMO SYSTEM ACTIVE' : hardwareConnected ? 'SYSTEM ONLINE' : 'SYSTEM OFFLINE',
    detail: demo ? telemetryAvailable === false ? 'Simulated offline scenario · no hardware connection' : 'Simulated telemetry · no hardware connection' : hardwareConnected ? 'ESP32 Connected' : 'ESP32 Disconnected',
    blynk: demo ? 'Blynk Simulation' : hardwareConnected ? 'Blynk Connected' : 'Blynk Offline',
    environment: demo ? 'DEMO ENVIRONMENT · MOCK TELEMETRY' : 'LIVE ENVIRONMENT',
    telemetry: demo ? 'MOCK TELEMETRY' : hardwareConnected ? 'LIVE TELEMETRY' : 'LAST KNOWN DATA',
  };
}

export default function SystemStatus() {
  const { mode, hardwareConnected } = useVehicle();
  const status = useSystemStatus();
  const color = mode === 'demo' ? 'border-cyan-300/25 bg-cyan-300/5 text-cyan-300' : hardwareConnected ? 'status-green' : 'status-red';
  return <div className="text-right">
    <span className={`status-pill ${color}`} data-testid="system-status"><span className={`h-1.5 w-1.5 rounded-full bg-current ${mode === 'live' && hardwareConnected ? 'telemetry-pulse' : ''}`} />{status.label}</span>
    <p className="mt-2 text-[10px] text-slate-500">{status.detail}</p>
  </div>;
}
