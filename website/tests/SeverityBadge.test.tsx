import { describe, it, expect } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { setupDom } from './setup-dom';
import { SeverityBadge } from '../src/components/SeverityBadge';
import type { Severity } from '../src/types';

// Install happy-dom globals before rendering anything.
setupDom();

describe('SeverityBadge', () => {
  const renderBadge = (severity: Severity) => {
    const { container } = render(<SeverityBadge severity={severity} />);
    return container;
  };

  it.each([
    ['low', 'Low'],
    ['mid', 'Mid'],
    ['high', 'High'],
  ])('renders the %s label', (_severity, label) => {
    const container = renderBadge(_severity as Severity);
    expect(container.textContent).toContain(label);
  });

  it.each([
    ['low', 'bg-blue-500/15'],
    ['mid', 'bg-amber-500/15'],
    ['high', 'bg-red-500/15'],
  ])('applies the correct severity color class', (_severity, expectedClass) => {
    const container = renderBadge(_severity as Severity);
    expect(container.innerHTML).toContain(expectedClass);
  });
});
