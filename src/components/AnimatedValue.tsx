import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

// Crossfade actual received values; never generate interpolated telemetry readings.
export default function AnimatedValue({ value, disabled = false }: { value: string | number | null | undefined; disabled?: boolean }) {
  const current = String(value ?? '—');
  const previous = useRef(current);
  const [outgoing, setOutgoing] = useState<string | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (previous.current !== current && !reduced && !disabled) setOutgoing(previous.current);
    else if (reduced || disabled) setOutgoing(null);
    previous.current = current;
    const timer = setTimeout(() => setOutgoing(null), 320);
    return () => clearTimeout(timer);
  }, [current, reduced, disabled]);
  const animate = outgoing !== null && !reduced && !disabled;
  return <span className="relative inline-block tabular-nums">
    {animate && <span aria-hidden="true" className="value-outgoing">{outgoing}</span>}
    <span key={current} className={animate ? 'value-incoming' : ''}>{current}</span>
  </span>;
}
