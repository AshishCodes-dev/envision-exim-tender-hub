import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db, initDb } from './db.js';
import { seedIfEmpty } from './seed.js';
import tendersRouter from './routes/tenders.js';
import dashboardRouter from './routes/dashboard.js';
import employeesRouter from './routes/employees.js';
import notificationsRouter from './routes/notifications.js';

initDb();
seedIfEmpty();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  const counts = {
    employees: db.prepare('SELECT COUNT(*) AS count FROM employees').get().count,
    tenders: db.prepare('SELECT COUNT(*) AS count FROM tenders').get().count,
    notifications: db.prepare('SELECT COUNT(*) AS count FROM notifications').get().count,
  };

  res.json({
    status: 'ok',
    service: 'Envision Exim Enquiry Tender Hub API',
    database: 'sqlite',
    counts,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/tenders', tendersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/notifications', notificationsRouter);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
