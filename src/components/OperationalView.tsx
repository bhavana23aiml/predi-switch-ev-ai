import { ReactNode } from 'react';
import { WifiOff } from 'lucide-react';
import { useVehicle } from './VehicleProvider';

export default function OperationalView({ children }: { children: ReactNode }) {
  const { telemetryAvailable, data, mode } = useVehicle();
  const offline = telemetryAvailable === false;
  return <div className="relative isolate">
    <div data-testid="operational-content" data-offline={offline} className={`operational-content ${offline ? 'operational-offline' : ''}`} inert={offline}>{children}</div>
    <div className={`offline-overlay ${offline ? 'offline-overlay-visible' : ''}`} aria-hidden={!offline}>
      <section role={offline ? 'status' : undefined} aria-label="Hardware connection" className="mx-auto w-full max-w-md rounded-2xl border border-red-400/30 bg-[#fdfbff]/95 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/25 bg-red-400/10 text-red-700"><WifiOff size={23}/></div>
        <h2 className="flex items-center justify-center gap-2 text-lg font-semibold tracking-wider"><span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_10px_#f8717160]"/>{mode === 'demo' ? 'SIMULATED HARDWARE OFFLINE' : 'HARDWARE OFFLINE'}</h2>
        <p className="mt-4 text-sm text-slate-800">{mode === 'demo' ? 'Hardware Offline demo scenario selected.' : 'ESP32 is not currently connected to Blynk.'}</p>
        <p className="mt-2 text-xs leading-6 text-slate-600">{mode === 'demo' ? 'Mock telemetry and predictions are paused. No hardware connection is being checked.' : 'Live telemetry and AI predictions are temporarily unavailable.'}</p>
        <p className="mt-2 text-xs text-slate-800">{data ? 'Showing last known vehicle data.' : 'No vehicle data has been received yet.'}</p>
        <div className="my-5 rounded-xl border border-violet-200/60 bg-violet-100/30 p-3"><span className="text-[10px] uppercase tracking-wider text-slate-600">Last received:</span><p className="mt-1 text-xs tabular-nums" data-testid="last-received">{data ? new Date(data.timestamp).toLocaleString() : 'No samples received'}</p></div>
        <span className="rounded-full border border-red-300/20 bg-red-400/10 px-3 py-1 text-[9px] tracking-wider text-red-700">{data ? 'LAST KNOWN DATA' : 'NO CACHED DATA'}</span>
        <p className="mt-5 text-xs text-slate-600">{mode === 'demo' ? 'Select Stable Driving or Reserve Transfer Approaching to resume.' : 'Reconnect the ESP32 to resume live monitoring.'}</p>
        
      </section>
    </div>
  </div>;
}
