import { useVehicle } from './VehicleProvider';
export default function VehicleVisual() {
  const { data, telemetryAvailable, paused } = useVehicle();
  const main = data?.active_battery === 'MAIN';
  const reserve = data?.active_battery === 'RESERVE';
  const ready = telemetryAvailable === true && main && data.time_to_reserve_minutes < 5;
  const reserveColor = reserve ? '#a78bfa' : ready ? '#fbbf24' : '#78899c';
  return <svg viewBox="0 0 760 310" role="img" aria-label="Electric vehicle technical silhouette with illuminated dual battery pack" className="vehicle-illustration h-full w-full">
    <defs><linearGradient id="body" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#859aa9"/><stop offset=".45" stopColor="#354b60"/><stop offset="1" stopColor="#152331"/></linearGradient><linearGradient id="glass"><stop stopColor="#0b1c2b"/><stop offset="1" stopColor="#2c4a5c"/></linearGradient></defs>
    <g fill="none" stroke="#183245" strokeWidth=".7"><ellipse cx="380" cy="238" rx="303" ry="46"/><ellipse cx="380" cy="238" rx="250" ry="32"/><path d="M40 258H710M90 280L255 188M665 280L495 188"/></g>
    <ellipse cx="390" cy="236" rx="244" ry="17" fill="#050e18"/>
    <g stroke="#567082" strokeWidth="1.2">
      <ellipse cx="233" cy="220" rx="35" ry="42" fill="#080f19"/><ellipse cx="235" cy="221" rx="23" ry="30" fill="#233444"/><ellipse cx="235" cy="221" rx="11" ry="20" fill="#0c1926"/>
      <ellipse cx="555" cy="210" rx="32" ry="39" fill="#080f19"/><ellipse cx="556" cy="211" rx="20" ry="27" fill="#233444"/><ellipse cx="556" cy="211" rx="9" ry="17" fill="#0c1926"/>
      <path d="M105 199Q107 176 139 163L224 142Q268 78 321 73L448 77Q487 84 539 128L612 145Q638 153 649 175L647 201Q628 220 590 227L587 204Q580 167 552 167Q518 169 516 219L272 244Q276 188 240 179Q200 175 193 226L135 220Q113 215 105 199Z" fill="url(#body)"/>
      <path d="M242 140Q275 92 321 85L365 86L355 135Z" fill="url(#glass)"/><path d="M379 86L442 88Q476 96 512 129L369 134Z" fill="url(#glass)"/>
      <path d="M243 151L511 139L503 211L286 231L280 177Z" fill="#183447" fillOpacity=".7"/>
      <path d="M366 146L361 224M257 148L281 173M511 139L534 149M137 165L198 179M585 151L629 169" fill="none"/>
      <path d="M121 181L183 191L180 200L119 191Z" fill="#ede9fe" stroke="#ddd6fe"/><path d="M608 160L633 171L638 178L612 172Z" fill="#c4b5fd"/>
      <path d="M127 207L180 214M296 237L504 216" stroke="#b7a0f8" strokeWidth="2"/>
      <path d="M378 156l15-1M470 151l15-1" stroke="#9cb0bc" strokeWidth="2"/>
    </g>
    <g className={`battery-module ${main && telemetryAvailable && !paused ? 'battery-breathing' : ''}`} transform="translate(295 174) skewY(-5)" stroke={main ? '#c4b5fd' : '#66788b'} style={{filter:main?'drop-shadow(0 0 5px #a78bfa55)':'none'}}><rect width="112" height="32" rx="4" fill={main?'#35294f':'#20303e'}/>{Array.from({length:7},(_,i)=><rect key={i} x={6+i*14} y="5" width="9" height="22" rx="1.5" fill={main?'#a78bfa':'#617285'} fillOpacity=".65" stroke="none"/>)}</g>
    <g className={`battery-module ${reserve && telemetryAvailable && !paused ? 'battery-breathing' : ''}`} transform="translate(418 168) skewY(-5)" stroke={reserveColor} style={{filter:reserve?'drop-shadow(0 0 5px #a78bfa55)':ready?'drop-shadow(0 0 3px #fbbf2440)':'none'}}><rect width="66" height="27" rx="4" fill="#1c2c39"/>{Array.from({length:4},(_,i)=><rect key={i} x={6+i*14} y="5" width="9" height="17" rx="1.5" fill={reserveColor} fillOpacity={reserve?'.65':'.25'} stroke="none"/>)}</g>
    <g fill="none" stroke={reserveColor} strokeWidth="1" opacity=".75"><path d="M450 166V55H485"/><circle cx="450" cy="166" r="3" fill={reserveColor}/></g>
    <g fill="none" stroke={main?'#a78bfa':'#78899c'} strokeWidth="1" opacity=".75"><path d="M335 207L308 266H208"/><circle cx="335" cy="207" r="3"/></g>
    <text x="492" y="51" fill={reserveColor} fontSize="11" fontFamily="sans-serif" letterSpacing="1.2">RESERVE BATTERY</text><text data-testid="reserve-module-state" x="492" y="68" fill={reserveColor} fontSize="10" fontFamily="sans-serif">{reserve?'ACTIVE':ready?'READY / STANDBY':'STANDBY'}</text>
    <text x="85" y="270" fill={main?'#c4b5fd':'#78899c'} fontSize="11" fontFamily="sans-serif" letterSpacing="1.2">MAIN BATTERY</text>
  </svg>;
}
