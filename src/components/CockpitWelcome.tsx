import { Zap } from 'lucide-react';
import { useVehicle } from './VehicleProvider';
export default function CockpitWelcome() {
  const { mode, hardwareConnected } = useVehicle();
  const demo = mode === 'demo';
  const offline = !demo && !hardwareConnected;
  return <div className={`mt-4 flex items-center gap-3 rounded-lg border px-4 py-3 ${offline ? 'border-red-300/15 bg-red-300/5 text-red-200' : 'border-violet-300/15 bg-violet-300/5 text-violet-200'}`}>
    <Zap size={15} className="shrink-0"/>
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1"><span className="text-[9px] font-medium tracking-[.12em]">{demo ? 'SIMULATION DRIVE MODE' : offline ? 'VEHICLE LINK OFFLINE' : 'WELCOME TO INTELLIGENT DRIVE MODE'}</span><span className="text-[10px] text-slate-400">{demo ? 'Exploring PrediSwitch-EV with simulated telemetry' : offline ? 'Reconnect ESP32 to restore live energy intelligence' : 'Energy system ready · AI monitoring active'}</span></div>
  </div>;
}
