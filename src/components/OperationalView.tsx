import { ReactNode } from 'react';
import { WifiOff } from 'lucide-react';
import { useVehicle } from './VehicleProvider';

export default function OperationalView({ children }: { children: ReactNode }) {
  const { hardwareConnected, data } = useVehicle();
  const offline = hardwareConnected === false;
  return <div className="relative isolate">
    <div data-testid="operational-content" data-offline={offline} className={`operational-content ${offline ? 'operational-offline' : ''}`} inert={offline}>{children}</div>
    <div className={`offline-overlay ${offline ? 'offline-overlay-visible' : ''}`} aria-hidden={!offline}>
      <section role={offline ? 'status' : undefined} aria-label="Hardware connection" className="mx-auto w-full max-w-md rounded-2xl border border-red-400/30 bg-[#111c29]/95 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/25 bg-red-400/10 text-red-300"><WifiOff size={23}/></div>
        <h2 className="flex items-center justify-center gap-2 text-lg font-semibold tracking-wider"><span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_10px_#f8717160]"/>HARDWARE OFFLINE</h2>
        <p className="mt-4 text-sm text-slate-200">ESP32 is not currently connected to Blynk.</p>
        <p className="mt-2 text-xs leading-6 text-slate-400">Live telemetry and AI predictions are temporarily unavailable.</p>
        <p className="mt-2 text-xs text-slate-300">{data ? 'Showing last known vehicle data.' : 'No vehicle data has been received yet.'}</p>
        <div className="my-5 rounded-xl border border-white/5 bg-slate-950/30 p-3"><span className="text-[10px] uppercase tracking-wider text-slate-400">Last received:</span><p className="mt-1 text-xs tabular-nums" data-testid="last-received">{data ? new Date(data.timestamp).toLocaleString() : 'No samples received'}</p></div>
        <span className="rounded-full border border-red-300/20 bg-red-400/10 px-3 py-1 text-[9px] tracking-wider text-red-200">{data ? 'LAST KNOWN DATA' : 'NO CACHED DATA'}</span>
        <p className="mt-5 text-xs text-slate-400">Reconnect the ESP32 to resume live monitoring.</p>
        <p className="mt-2 text-[10px] text-slate-500">Demo: select an online scenario to simulate reconnection.</p>
      </section>
    </div>
  </div>;
}
