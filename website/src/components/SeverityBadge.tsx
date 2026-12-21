import { Badge } from './ui/badge';
import type { Severity } from '../types';

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: 'Low',
  mid: 'Mid',
  high: 'High',
};

const SEVERITY_CLASSES: Record<Severity, string> = {
  low: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  mid: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  high: 'bg-red-500/15 text-red-400 border border-red-500/30',
};

export interface SeverityBadgeProps {
  severity: Severity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={SEVERITY_CLASSES[severity]}
      title={`Severity: ${SEVERITY_LABELS[severity]}`}
    >
      {SEVERITY_LABELS[severity]}
    </Badge>
  );
}