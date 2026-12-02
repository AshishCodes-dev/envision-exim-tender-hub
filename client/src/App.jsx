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

  return (
    <main className="app-shell">
      <section className="setup-card">
        <span className="brand-tag">GLOBAL, LOCAL, TOTAL.</span>
        <h1>ENVISION EXIM PVT. LTD.</h1>
        <p className="setup-subtitle">Enquiry Tender Hub - Base Workspace Ready</p>

        <div className="status-box">
          <span>Backend API</span>
          <span className="status-indicator">
            <span className={`dot ${health.state}`} />
            {health.label}
          </span>
        </div>
      </section>
    </main>
  );
}

export default App;
