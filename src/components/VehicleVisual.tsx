export default function VehicleVisual() {
  return <svg viewBox="0 0 760 310" role="img" aria-label="Electric vehicle technical silhouette with illuminated dual battery pack" className="h-full w-full">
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
      <path d="M121 181L183 191L180 200L119 191Z" fill="#b8f4ff" stroke="#72e7fa"/><path d="M608 160L633 171L638 178L612 172Z" fill="#78e6ee"/>
      <path d="M127 207L180 214M296 237L504 216" stroke="#54dcf2" strokeWidth="2"/>
      <path d="M378 156l15-1M470 151l15-1" stroke="#9cb0bc" strokeWidth="2"/>
    </g>
    <g transform="translate(300 174) skewY(-5)" stroke="#46d9e8"><rect width="171" height="32" rx="4" fill="#123e4e" fillOpacity=".9"/>{Array.from({length:12},(_,i)=><rect key={i} x={6+i*13.2} y="5" width="9" height="22" rx="1.5" fill="#22d3ee" fillOpacity={i<9?'.65':'.12'} stroke="none"/>)}</g>
    <g fill="none" stroke="#22d3ee" strokeWidth="1" opacity=".75"><path d="M380 170V55H475"/><circle cx="380" cy="170" r="3" fill="#22d3ee"/><path d="M335 207L308 266H208"/><circle cx="335" cy="207" r="3" fill="#22d3ee"/></g>
    <text x="482" y="58" fill="#90bac7" fontSize="10" fontFamily="sans-serif" letterSpacing="1.5">DUAL-BATTERY PLATFORM</text><text x="115" y="270" fill="#50d9e9" fontSize="10" fontFamily="sans-serif" letterSpacing="1.5">ENERGY CORE</text>
  </svg>;
}
