const passport      = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { pool }      = require('./db');

passport.use(new GoogleStrategy({
  clientID:     process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL:  `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`,
},
async (accessToken, refreshToken, profile, done) => {
  try {
    const email  = profile.emails[0].value;
    const name   = profile.displayName;
    const avatar = profile.photos[0]?.value;
    const google_id = profile.id;

    // Check if user exists
    let { rows } = await pool.query('SELECT * FROM logins WHERE email = $1', [email]);

    if (rows.length === 0) {
      // Create new user
      const result = await pool.query(
        'INSERT INTO logins (name, email, google_id, avatar) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, email, google_id, avatar]
      );
      rows = result.rows;
    } else if (!rows[0].google_id) {
      // Link Google to existing account
      await pool.query('UPDATE logins SET google_id = $1, avatar = $2 WHERE email = $3', [google_id, avatar, email]);
    }

    return done(null, rows[0]);
  } catch (err) {
    return done(err, null);
  }
}));

module.exports = passport;
