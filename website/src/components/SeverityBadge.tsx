import type { Severity } from '../types';

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: 'Low',
  mid: 'Mid',
  high: 'High',
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  low: '#1d4ed8',
  mid: '#b45309',
  high: '#b91c1c',
};

export interface SeverityBadgeProps {
  severity: Severity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const color = SEVERITY_COLORS[severity];
  return (
    <span
      className="severity-badge"
      style={{ backgroundColor: `${color}15`, color, borderColor: `${color}66` }}
      title={`Severity: ${SEVERITY_LABELS[severity]}`}
    >
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
