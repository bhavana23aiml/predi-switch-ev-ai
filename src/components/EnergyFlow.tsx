import { BrainCircuit } from 'lucide-react';
import { useVehicle } from './VehicleProvider';
export default function EnergyFlow() {
  const { data, telemetryAvailable, paused } = useVehicle();
  const main = data?.active_battery === 'MAIN';
  const reserve = data?.active_battery === 'RESERVE';
  const animate = telemetryAvailable === true && !paused;
  return <section className="panel !px-5 !py-4">
    <div className="section-heading"><h2>Current energy flow</h2><span>{telemetryAvailable === false ? 'LAST KNOWN FLOW' : 'MOCK POWER DISTRIBUTION'}</span></div>
    <div className="grid items-center gap-4 lg:grid-cols-[1fr_190px]">
      <svg viewBox="0 0 700 260" role="img" aria-label={`Parallel main and reserve batteries feed the vehicle load through ESP32 relay selection. ${data?.active_battery ?? 'No'} battery active.`} className="w-full">
        <defs><marker id="flow-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="context-stroke"/></marker></defs>
        <g fill="none" strokeWidth="2" markerEnd="url(#flow-arrow)">
          <path d="M110 55V88" stroke={data?.solar_on ? '#a78bfa' : '#405268'} strokeDasharray="4 5"/>
          <path data-testid="main-flow" data-active={main} d="M200 118H345V147H478" stroke={main ? '#a78bfa' : '#405268'} className={main && animate ? 'energy-flow-active' : ''}/>
          <path data-testid="reserve-flow" data-active={reserve} d="M200 218H345V147H478" stroke={reserve ? '#a78bfa' : '#405268'} className={reserve && animate ? 'energy-flow-active' : ''} strokeDasharray={reserve ? undefined : '4 5'}/>
        </g>
        <rect x="20" y="10" width="180" height="45" rx="11" fill="#221e30" stroke="#34485d"/><text x="110" y="29" textAnchor="middle" fill="#cbd5e1" fontSize="12">Solar Input</text><text x="110" y="44" textAnchor="middle" fill="#91a1b5" fontSize="9">{data?.solar_on ? 'ACTIVE' : 'INACTIVE'}</text>
        {[{ y:88, title:'MAIN BATTERY', active:main, state:main?'SUPPLYING LOAD':'INACTIVE' },{ y:188, title:'RESERVE BATTERY', active:reserve, state:reserve?'SUPPLYING LOAD':'STANDBY' }].map(b=><g key={b.title}><rect x="20" y={b.y} width="180" height="60" rx="12" fill={b.active?'#302644':'#221e30'} stroke={b.active?'#a78bfa':'#536275'} className="transition-all duration-300"/><text x="110" y={b.y+25} textAnchor="middle" fill={b.active?'#ddd6fe':'#cbd5e1'} fontSize="12">{b.title}</text><text x="110" y={b.y+43} textAnchor="middle" fill={b.active?'#a78bfa':'#91a1b5'} fontSize="9">{data?b.state:'AWAITING DATA'}</text></g>)}
        <circle cx="345" cy="147" r="8" fill="#122332" stroke="#c4b5fd"/><text x="345" y="90" textAnchor="middle" fill="#cbd5e1" fontSize="11">ESP32 relay selection</text><text x="345" y="108" textAnchor="middle" fill="#91a1b5" fontSize="9">Mutually exclusive sources</text>
        <rect x="485" y="116" width="195" height="63" rx="12" fill="#302644" stroke="#a78bfa"/><text x="582" y="142" textAnchor="middle" fill="#ede9fe" fontSize="13">DC / Vehicle Load</text><text x="582" y="164" textAnchor="middle" fill="#c4b5fd" fontSize="16">{data ? `${data.power_watts.toFixed(2)} W` : '—'}</text>
      </svg>
      <div className="rounded-xl border border-dashed border-slate-600/60 bg-slate-900/30 p-4"><BrainCircuit size={19} className="mb-3 text-blue-300"/><h3 className="text-xs">AI Monitoring Layer</h3><p className="mt-1 text-xs text-blue-300">Prediction only</p><p className="mt-3 text-[10px] leading-5 text-slate-400">Observes telemetry. No connection to relay control.</p></div>
    </div>
    <div className="mt-3 border-t border-white/5 pt-3 text-[10px] text-slate-400">AI monitors & predicts · ESP32 controls relay</div>
  </section>;
}
