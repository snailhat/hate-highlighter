import { describe, it, expect } from 'bun:test';
import { render } from '@testing-library/react';
import { setupDom } from './setup-dom';
import { ThemeProvider } from '../src/components/theme-provider';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from '../src/components/Navbar';

// Install happy-dom globals before rendering anything.
setupDom();

describe('Navbar', () => {
  it('renders the brand link to /', () => {
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const link = container.querySelector('a[href="/"]');
    expect(link).not.toBeNull();
    expect(link?.textContent).toBe('Hate Highlighter');
  });

  it('renders Home and Dictionary navigation links', () => {
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const links = container.querySelectorAll('a[href]');
    const hrefs = Array.from(links).map((l) => l.getAttribute('href')).filter(Boolean);
    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/dictionary');
  });
});
