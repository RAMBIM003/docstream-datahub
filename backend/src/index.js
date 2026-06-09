require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const session      = require('express-session');
const passport     = require('./services/passport');

const reportRoutes      = require('./routes/report');
const authRoutes        = require('./routes/auth');
const catalogRoutes     = require('./routes/catalog');
const lineageRoutes     = require('./routes/lineage');
const governanceRoutes  = require('./routes/governance');
const connectionsRoutes = require('./routes/connections');
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/authMiddleware');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({ secret: process.env.JWT_SECRET || 'docstream_secret', resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());

app.get('/health', (req, res) => res.json({ status: 'ok', app: 'DocStream' }));

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes — specific routes FIRST, generic /api last
app.use('/api/catalog',     authMiddleware, catalogRoutes);
app.use('/api/lineage',     authMiddleware, lineageRoutes);
app.use('/api/governance',  authMiddleware, governanceRoutes);
app.use('/api/connections', authMiddleware, connectionsRoutes);
app.use('/api',             authMiddleware, reportRoutes);

app.use(errorHandler);

app.listen(PORT, () => console.log(`DocStream API running on port ${PORT}`));
