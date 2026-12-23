import Chip from '@mui/material/Chip';
import type { Severity } from '../types';

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: 'Low',
  mid: 'Mid',
  high: 'High',
};

const SEVERITY_COLORS: Record<Severity, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  low: 'info',
  mid: 'warning',
  high: 'error',
};

export interface SeverityBadgeProps {
  severity: Severity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <Chip
      label={SEVERITY_LABELS[severity]}
      size="small"
      variant="outlined"
      color={SEVERITY_COLORS[severity]}
      title={`Severity: ${SEVERITY_LABELS[severity]}`}
    />
  );
}