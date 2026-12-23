import { AppBar, Toolbar, Typography, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { ThemeToggle } from './theme-toggle';

const MARKETPLACES = [
  {
    name: 'Firefox Add-on',
    url: 'https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/',
  },
  {
    name: 'Chrome Extension',
    url: 'https://chrome.google.com/webstore', // populated once published
  },
] as const;

export function Navbar() {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" noWrap>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
            Hate Highlighter
          </Link>
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Link to="/" style={{ textDecoration: 'none' }}>
          Home
        </Link>
        <Link to="/dictionary" style={{ textDecoration: 'none' }}>
          Dictionary
        </Link>
        {MARKETPLACES.map((m) => (
          <a
            key={m.name}
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            {m.name}
          </a>
        ))}
        <ThemeToggle />
      </Toolbar>
    </AppBar>
  );
}