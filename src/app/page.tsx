import { checkOllama } from '@/core/ollama';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const ollama = await checkOllama();
  return (
    <main style={{ maxWidth: 640, margin: '64px auto', padding: '0 16px' }}>
      <h1>FolderRAG</h1>
      <section style={{ background: '#fff', border: '1px solid #E4E4E0', borderRadius: 12, padding: 16 }}>
        <strong>Ollama: </strong>
        {ollama.running ? (
          <>
            <span style={{ color: '#2F5BEA' }}>running</span> — {ollama.models.length} model(s) installed
            {ollama.fix && <pre>{ollama.fix}</pre>}
          </>
        ) : (
          <>
            <span style={{ color: '#B42318' }}>not reachable</span>
            <p>{ollama.error}</p>
            <p style={{ color: '#52525B' }}>{ollama.fix}</p>
          </>
        )}
      </section>
    </main>
  );
}
