import { useEffect, useState } from 'react';

type Health = {
  ollama:
    | { running: true; models: string[]; fix: string | null }
    | { running: false; error: string; fix: string };
};

export function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setError('Cannot reach the API. Is `npm run dev` running?'));
  }, []);

  const o = health?.ollama;
  return (
    <main style={{ maxWidth: 640, margin: '64px auto', padding: '0 16px' }}>
      <h1>FolderRAG</h1>
      <section style={{ background: '#fff', border: '1px solid #E4E4E0', borderRadius: 12, padding: 16 }}>
        <strong>Ollama: </strong>
        {error && <span style={{ color: '#B42318' }}>{error}</span>}
        {!error && !o && 'checking…'}
        {o?.running && (
          <>
            <span style={{ color: '#2F5BEA' }}>running</span> — {o.models.length} model(s) installed
            {o.fix && <pre>{o.fix}</pre>}
          </>
        )}
        {o && !o.running && (
          <>
            <span style={{ color: '#B42318' }}>not reachable</span>
            <p>{o.error}</p>
            <p style={{ color: '#52525B' }}>{o.fix}</p>
          </>
        )}
      </section>
    </main>
  );
}
