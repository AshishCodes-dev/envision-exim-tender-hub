import { useEffect, useState } from 'react';

function App() {
  const [health, setHealth] = useState({ state: 'checking', label: 'Checking API...' });

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error('API unreachable');
        return res.json();
      })
      .then(() => {
        setHealth({ state: 'ok', label: 'Connected' });
      })
      .catch(() => {
        setHealth({ state: 'err', label: 'Offline (Start backend server)' });
      });
  }, []);

  const dotClass =
    health.state === 'ok'
      ? 'bg-emerald-500'
      : health.state === 'err'
        ? 'bg-red-500'
        : 'bg-yellow-400';

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#0a0b0d] text-white">
      <section className="w-full max-w-lg rounded-2xl bg-[#121419] border border-[#252932] p-8">
        <span className="inline-block text-[11px] font-bold tracking-[0.14em] text-yellow-400 bg-yellow-400/10 px-2.5 py-1 rounded mb-4">
          GLOBAL, LOCAL, TOTAL.
        </span>
        <h1 className="text-xl font-bold tracking-tight">ENVISION EXIM PVT. LTD.</h1>
        <p className="text-sm text-zinc-400 mt-1 mb-6">
          Enquiry Tender Hub - Base Workspace Ready
        </p>

        <div className="flex items-center justify-between rounded-xl bg-[#191c23] border border-[#252932] px-4 py-3.5 text-sm">
          <span className="text-zinc-300">Backend API</span>
          <span className="flex items-center gap-2 font-semibold">
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            {health.label}
          </span>
        </div>
      </section>
    </main>
  );
}

export default App;
