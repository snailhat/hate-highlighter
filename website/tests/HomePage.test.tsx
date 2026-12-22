import { describe, it, expect } from 'bun:test';
import { render } from '@testing-library/react';
import { setupDom } from './setup-dom';
import { ThemeProvider } from '../src/components/theme-provider';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../src/pages/HomePage';

// Install happy-dom globals before rendering anything.
setupDom();

describe('HomePage', () => {
  const tagline =
    'Identify and understand hateful speech on the internet — a browser extension plus a browsable dictionary of tracked terms.';

  it('renders the site title and tagline', () => {
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(container.textContent).toContain('Hate Highlighter');
    expect(container.textContent).toContain(tagline);
  });

  it('has an Open Dictionary link pointing at /dictionary', () => {
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const link = container.querySelector('a[href="/dictionary"]');
    expect(link).not.toBeNull();
    expect(link?.textContent).toBe('Open Dictionary');
  });
});
