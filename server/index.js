import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import session from 'express-session';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';

import { executeQuery } from './databaseConnection.js';
import publicStatsRouter from './routes/publicStatsRouter.js';
import casualGameRouter from './routes/casualGameRouter.js';
import tournamentGameRouter from './routes/tournamentGameRouter.js';

const app = express();
const port = 3001;

app.use(morgan('dev'));
app.use(express.json());


app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^http:\/\/localhost:\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));


app.use(session({
  secret: 'polito-wa1-battleship-secret-key-string',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  }
}));

app.use(passport.initialize());
app.use(passport.session());


passport.use(new LocalStrategy(async (username, password, cb) => {
  try {
    const rows = await executeQuery(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return cb(null, false, { message: 'Incorrect username or password.' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      return cb(null, false, { message: 'Incorrect username or password.' });
    }

    return cb(null, {
      id: user.id,
      username: user.username
    });
  } catch (err) {
    return cb(err);
  }
}));

passport.serializeUser((user, cb) => {
  cb(null, user);
});

passport.deserializeUser((user, cb) => {
  cb(null, user);
});


app.post('/api/sessions', passport.authenticate('local'), (req, res) => {
  return res.json(req.user);
});


app.delete('/api/sessions', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    return res.json({ message: 'Successfully logged out.' });
  });
});


app.get('/api/sessions/current', (req, res) => {
  if (req.isAuthenticated()) {
    return res.json(req.user);
  }

  return res.status(401).json({ error: 'Not authenticated.' });
});

app.use(publicStatsRouter);
app.use(casualGameRouter);
app.use(tournamentGameRouter);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});