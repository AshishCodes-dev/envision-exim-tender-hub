import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db, initDb, isPostgres } from './db.js';
import { seedIfEmpty } from './seed.js';
import tendersRouter from './routes/tenders.js';
import dashboardRouter from './routes/dashboard.js';
import employeesRouter from './routes/employees.js';
import notificationsRouter from './routes/notifications.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Envision Exim Pvt. Ltd. - Enquiry Tender Hub API',
    tagline: 'GLOBAL, LOCAL, TOTAL.',
    health: '/api/health',
  });
});

app.get('/api/health', async (req, res, next) => {
  try {
    const [empRow, tenderRow, notifRow] = await Promise.all([
      db.get('SELECT COUNT(*) AS count FROM employees'),
      db.get('SELECT COUNT(*) AS count FROM tenders'),
      db.get('SELECT COUNT(*) AS count FROM notifications'),
    ]);

    res.json({
      status: 'ok',
      service: 'Envision Exim Enquiry Tender Hub API',
      database: isPostgres ? 'supabase-postgres' : 'sqlite',
      counts: {
        employees: Number(empRow?.count || 0),
        tenders: Number(tenderRow?.count || 0),
        notifications: Number(notifRow?.count || 0),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/tenders', tendersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/notifications', notificationsRouter);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

async function start() {
  await initDb();
  await seedIfEmpty();
  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT} (${isPostgres ? 'Supabase PostgreSQL' : 'SQLite'})`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
