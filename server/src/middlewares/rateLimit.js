const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

// Protection contre la force brute (OWASP A07 — Identification and Authentication Failures).
// Stockage en mémoire : suffisant pour un seul serveur Node (Passenger).

const tooMany = (message) => (req, res, _next, options) =>
  res.status(options.statusCode).json({ error: message });

// Connexion : 5 échecs max par IP ET par email sur 15 minutes.
// Les connexions réussies ne comptent pas (skipSuccessfulRequests).
// La clé combine IP + email : un attaquant ne peut pas viser un compte en boucle,
// et un utilisateur légitime sur une autre IP n'est pas bloqué.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    return `${ipKeyGenerator(req.ip)}|${email}`;
  },
  handler: tooMany('Trop de tentatives de connexion. Réessaie dans 15 minutes.'),
});

// Filet de sécurité par IP seule : 30 tentatives de connexion par 15 minutes,
// pour bloquer un attaquant qui change d'email à chaque essai.
const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooMany('Trop de tentatives depuis cette connexion. Réessaie dans 15 minutes.'),
});

// Inscription : 10 créations de compte par IP et par heure (anti-création en masse).
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooMany("Trop d'inscriptions depuis cette connexion. Réessaie plus tard."),
});

module.exports = { loginLimiter, loginIpLimiter, registerLimiter };
