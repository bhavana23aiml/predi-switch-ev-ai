import AnimatedValue from './AnimatedValue';
import { BrainCircuit, Clock3, ShieldCheck, TrendingDown } from 'lucide-react';
import { useVehicle } from './VehicleProvider';
export default function PredictionCards({ detailed = false }: { detailed?: boolean }) {
  const { data: d, telemetryAvailable, mode } = useVehicle();
  const offline = telemetryAvailable === false;
  const unavailable = telemetryAvailable !== true || !d;
  const empty = offline ? 'OFFLINE' : 'Unavailable';
  const gated = !!d && (d.time_to_reserve_minutes < 5 || d.future_voltage_prediction === null);
  const cards = [
    { id:'runtime', title:'Time to Reserve', full:'TIME TO STABLE RESERVE TRANSFER', purpose:'WHEN?', icon:Clock3, model:'Random Forest', value:unavailable?empty:d.time_to_reserve_minutes.toFixed(2), unit:unavailable?'':'min', status:unavailable?'UNAVAILABLE':d.active_battery==='RESERVE'?'RESERVE ACTIVE':d.time_to_reserve_minutes<5?'SWITCH APPROACHING':'STABLE', tone:!unavailable&&d.time_to_reserve_minutes<5?'amber':'lavender', text:'Predicts time until stable MAIN → RESERVE transfer.', detail:'Inputs include rolling voltage, temperature, current, discharge rate and voltage slope. Relay switching remains with ESP32.', interpretation:unavailable?'Unavailable':d.time_to_reserve_minutes<2?'Critical':d.time_to_reserve_minutes<5?'Watch':'Stable'},
    { id:'forecast', title:'5-Min Voltage Forecast',full:'5-MINUTE MAIN VOLTAGE FORECAST',purpose:'WHAT NEXT?',icon:TrendingDown,model:'Linear Regression',value:unavailable?empty:gated?'NOT APPLICABLE':d.future_voltage_prediction!.toFixed(2),unit:!unavailable&&!gated?'V':'',status:unavailable?'UNAVAILABLE':gated?'GATED':'FORECAST READY',tone:'blue',text:'Experimental prediction of MAIN battery voltage approximately 5 minutes ahead.',detail:'Only displayed when the predicted main-battery runtime covers the forecast horizon. Experimental output should not be interpreted as a validated voltage guarantee.',interpretation:'5-minute horizon'},
    { id:'condition', title:'Telemetry Condition',full:'TELEMETRY CONDITION',purpose:'UNUSUAL?',icon:ShieldCheck,model:'Isolation Forest',value:unavailable?empty:d.anomaly_condition,unit:'',status:unavailable?'UNAVAILABLE':d.anomaly_condition==='NORMAL'?'WITHIN LEARNED PATTERN':'REVIEW TELEMETRY',tone:'green',text:'Screens telemetry for patterns different from learned normal operation.',detail:'Unsupervised anomaly detection. An anomaly candidate does not mean a confirmed hardware fault. Mock score uses a positive-normal convention and is not a fault probability.',interpretation:unavailable?'Score unavailable':d.anomaly_score == null ? 'Score unavailable' : `${mode === 'demo' ? 'MOCK ANOMALY SCORE' : 'Anomaly score'}: ${d.anomaly_score.toFixed(3)}`},
  ];
  return <div className="grid gap-4 md:grid-cols-3">{cards.map(c=><article key={c.id} className={`panel prediction-card tone-${c.tone}`}>
    <div className="mb-3 flex items-center justify-between"><span className="text-[9px] font-semibold tracking-[.18em] accent-text">{c.purpose}</span>{c.id==='forecast'&&<span className="rounded border border-blue-300/20 bg-blue-300/5 px-2 py-1 text-[8px] tracking-wider text-blue-700">EXPERIMENTAL</span>}</div>
    <div className="flex items-center gap-2 text-xs font-medium"><c.icon size={16} className="accent-text"/>{detailed?c.full:c.title}</div>
    <div className="mb-3 mt-4 flex items-baseline gap-2"><strong data-testid={`prediction-${c.id}`} className={`${c.value.length>10?'text-2xl':c.id==='runtime'&&!unavailable?'text-[42px] instrument-number':'text-[30px]'} font-semibold tracking-tight accent-text`}><AnimatedValue value={c.value} disabled={unavailable}/></strong><span className="text-sm text-slate-600">{c.unit}</span></div>
    <span className="inline-flex rounded px-2 py-1 text-[8px] font-semibold tracking-[.08em] accent-badge">{c.status}</span>
    {offline?<p className="mt-3 text-xs text-red-700">{mode === 'demo' ? 'Select an active scenario to resume mock AI' : 'Reconnect ESP32 to run live AI'}</p>:<p className="mt-3 min-h-8 text-[11px] leading-relaxed text-slate-600">{c.text}</p>}
    {!unavailable&&c.id==='forecast'&&gated&&<p className="mt-2 text-[10px] text-amber-800/90">Reserve transfer predicted before forecast horizon.</p>}
    {detailed&&<div className="mt-5 border-t border-violet-200/60 pt-4"><span className="text-xs accent-text">{c.interpretation}</span><p className="mt-3 text-xs leading-6 text-slate-600">{c.detail}</p></div>}
    <div className="mt-4 flex items-center gap-1.5 border-t border-violet-200/60 pt-3 text-[10px] text-slate-600"><BrainCircuit size={12}/>{c.model}<span className="ml-auto text-[8px] text-slate-600">{mode === 'demo' ? 'MOCK OUTPUT' : 'BACKEND OUTPUT'}</span></div>
  </article>)}</div>;
}
