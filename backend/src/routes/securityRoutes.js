const router = require('express').Router();
const express = require('express');
const rateLimit = require('express-rate-limit');

// CSP reports carry no authenticated action. Browsers cannot attach our CSRF header.
router.post('/csp-report', rateLimit({ windowMs: 60000, limit: 30, legacyHeaders: false }),
  express.json({ type: ['application/csp-report', 'application/reports+json', 'application/json'], limit: '16kb' }),
  (req, res) => {
    const report = req.body?.['csp-report'];
    if (!report || typeof report !== 'object') return res.sendStatus(400);
    const directive = report['effective-directive'];
    const blocked = report['blocked-uri'];
    // Never retain URLs, queries, samples or cookies from untrusted reports.
    let blockedOrigin = 'other';
    try { blockedOrigin = new URL(blocked).origin; } catch {
      if (['inline', 'eval', 'data', 'self'].includes(blocked)) blockedOrigin = blocked;
    }
    console.info(JSON.stringify({ event: 'csp_violation',
      directive: typeof directive === 'string' && /^[a-z-]{1,60}$/.test(directive) ? directive : 'unknown',
      blockedOrigin: blockedOrigin.slice(0, 200),
    }));
    res.set('Cache-Control', 'no-store').sendStatus(204);
  });
module.exports = router;
