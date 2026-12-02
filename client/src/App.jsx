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
        : 'bg-yellow-400';

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#050507] text-white">
      <section className="w-full max-w-xl rounded-xl bg-[#0b0c10] border border-[#1f222a] p-8">
        <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#facc15] border border-yellow-500/30 bg-yellow-500/10 px-2.5 py-1 rounded mb-4">
          GLOBAL, LOCAL, TOTAL.
        </span>
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-white">
          ENVISION EXIM PVT. LTD.
        </h1>
        <p className="text-sm text-zinc-400 mt-1 mb-6">
          Enquiry Tender Hub &middot; REST API &amp; SQL Layer Ready
        </p>

        <div className="flex items-center justify-between rounded-lg bg-[#12141a] border border-[#1f222a] px-4 py-3 text-sm">
          <span className="text-zinc-300 font-medium">Backend &amp; SQL Database</span>
          <span className="flex items-center gap-2 font-medium text-white">
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            {health.label}
          </span>
        </div>

        {health.counts && (
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-[#12141a] border border-[#1f222a] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Tenders
              </p>
              <p className="text-2xl font-semibold tabular-nums text-[#facc15] mt-1">
                {health.counts.tenders}
              </p>
            </div>
            <div className="rounded-lg bg-[#12141a] border border-[#1f222a] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Employees
              </p>
              <p className="text-2xl font-semibold tabular-nums text-white mt-1">
                {health.counts.employees}
              </p>
            </div>
            <div className="rounded-lg bg-[#12141a] border border-[#1f222a] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Ram Sir Alerts
              </p>
              <p className="text-2xl font-semibold tabular-nums text-[#facc15] mt-1">
                {health.counts.notifications}
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
