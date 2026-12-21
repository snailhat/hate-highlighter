import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { DictionaryPage } from './pages/DictionaryPage';
import { TermDetailPage } from './pages/TermDetailPage';
import { loadDictionary } from './data';
import { flattenDictionary } from './types';
import { useEffect, useState } from 'react';
import type { DictionaryEntry } from './types';
import { ThemeProvider } from './components/theme-provider';

function AppContent() {
  const [entries, setEntries] = useState<readonly DictionaryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDictionary()
      .then(setEntries)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, []);

  const rows = entries ? flattenDictionary(entries) : [];

  if (error) {
    return (
      <div className="page">
        <h1>Unable to load dictionary</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ThemeProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dictionary" element={<DictionaryPage rows={rows} />} />
          <Route path="/term/:uuid" element={<TermDetailPage />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppContent />;
}
