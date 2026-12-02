import { useEffect, useState } from 'react';

function App() {
  const [health, setHealth] = useState({ state: 'checking', label: 'Checking API...', counts: null });

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error('API unreachable');
        return res.json();
      })
      .then((data) => {
        setHealth({
          state: 'ok',
          label: `Connected (${data.database || 'sql'})`,
          counts: data.counts || null,
        });
      })
      .catch(() => {
        setHealth({ state: 'err', label: 'Offline (Start backend server)', counts: null });
      });
  }, []);

  const dotClass =
    health.state === 'ok'
      ? 'bg-emerald-400'
      : health.state === 'err'
        ? 'bg-red-500'
        : 'bg-[#ffe01b]';

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-black text-white">
      <section className="w-full max-w-xl rounded-2xl bg-[#0a0b0e] border border-[#20242e] p-8 shadow-2xl">
        <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-black bg-[#ffe01b] px-2.5 py-1 rounded mb-4">
          GLOBAL, LOCAL, TOTAL.
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-white">ENVISION EXIM PVT. LTD.</h1>
        <p className="text-sm text-zinc-300 mt-1 mb-6">
          Enquiry Tender Hub - SQL Schema &amp; Auto ID Ready
        </p>

        <div className="flex items-center justify-between rounded-xl bg-[#13151b] border border-[#20242e] px-4 py-3.5 text-sm">
          <span className="text-white font-medium">Backend &amp; SQL Database</span>
          <span className="flex items-center gap-2 font-semibold text-white">
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            {health.label}
          </span>
        </div>

        {health.counts && (
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-xl bg-[#13151b] border border-[#20242e] p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">Tenders</p>
              <p className="text-xl font-bold text-[#ffe01b] mt-1">{health.counts.tenders}</p>
            </div>
            <div className="rounded-xl bg-[#13151b] border border-[#20242e] p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">Employees</p>
              <p className="text-xl font-bold text-white mt-1">{health.counts.employees}</p>
            </div>
            <div className="rounded-xl bg-[#13151b] border border-[#20242e] p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">Ram Sir Alerts</p>
              <p className="text-xl font-bold text-[#ffe01b] mt-1">{health.counts.notifications}</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
