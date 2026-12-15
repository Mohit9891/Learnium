const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { resolveRole, isAdminEmail } = require('../utils/adminAllowlist');

function getClient() {
  return new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
}

function signAppToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '7d' }
  );
}

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl || null,
  };
}

async function verifyGoogle(req, res, next) {
  try {
    const { idToken } = req.body || {};
    if (!idToken || typeof idToken !== 'string') {
      return res.status(400).json({ message: 'idToken is required' });
    }
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ message: 'Google sign-in is not configured on the server' });
    }

    let payload;
    try {
      const ticket = await getClient().verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid Google credential' });
    }

    const googleId = payload.sub;
    const email = (payload.email || '').trim().toLowerCase();
    if (!googleId || !email) {
      return res.status(401).json({ message: 'Google account has no email address' });
    }
    if (payload.email_verified === false) {
      return res.status(401).json({ message: 'Google email is not verified' });
    }
    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: 'Invalid Google credential audience' });
    }

    // Find existing user by email first (email is unique)
    let user = await User.findOne({ email });
    if (user) {
      let changed = false;
      // Link Google account on first Google sign-in (idempotent)
      if (!user.googleId) {
        user.googleId = googleId;
        changed = true;
      }
      // Update avatar if changed
      if (payload.picture && user.avatarUrl !== payload.picture) {
        user.avatarUrl = payload.picture;
        changed = true;
      }
      // Auto-promote admin emails
      if (isAdminEmail(email) && user.role !== 'admin') {
        user.role = 'admin';
        changed = true;
      }
      if (changed) {
        try {
          await user.save();
        } catch (err) {
          if (err && (err.code === 11000 || err.codeName === 'E11000')) {
            const byGoogleId = await User.findOne({ googleId });
            if (byGoogleId) {
              return res.json({ user: toPublicUser(byGoogleId), token: signAppToken(byGoogleId) });
            }
          }
          throw err;
        }
      }
      return res.json({ user: toPublicUser(user), token: signAppToken(user) });
    }

    // If no user found by email, check if there's an existing user with this googleId
    let userByGoogleId = await User.findOne({ googleId: googleId });
    if (userByGoogleId) {
      // Update avatar if changed
      if (payload.picture && userByGoogleId.avatarUrl !== payload.picture) {
        userByGoogleId.avatarUrl = payload.picture;
        await userByGoogleId.save();
      }
      // Auto-promote admin emails
      if (isAdminEmail(email) && userByGoogleId.role !== 'admin') {
        userByGoogleId.role = 'admin';
        await userByGoogleId.save();
      }
      return res.json({ user: toPublicUser(userByGoogleId), token: signAppToken(userByGoogleId) });
    }

    // Create new user
    try {
      const created = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId,
        avatarUrl: payload.picture || null,
        role: resolveRole(email, 'student'),
      });
      return res.status(201).json({ user: toPublicUser(created), token: signAppToken(created) });
    } catch (err) {
      if (err && (err.code === 11000 || err.codeName === 'E11000')) {
        // Duplicate key error - find existing user by email or googleId
        const existingByEmail = await User.findOne({ email });
        const existingByGoogleId = await User.findOne({ googleId: googleId });
        const existing = existingByEmail || existingByGoogleId;
        if (existing) {
          // Ensure the Google link is present (idempotent)
          if (!existing.googleId) {
            existing.googleId = googleId;
            await existing.save();
          }
          return res.json({ user: toPublicUser(existing), token: signAppToken(existing) });
        }
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
}

module.exports = { verifyGoogle };