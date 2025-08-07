const jwt = require('jsonwebtoken');
const DAO = require('../models/dao');
const db = new DAO();

const JWT_SECRET = process.env.JWT_SECRET || 'CLAVESECRETA';

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '');

  if (!token) {
    return res.status(401).json({ error: 'Falta token de autorización.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    const resultado = await db.consultar('SELECT nombre FROM "usuario" WHERE id = $1', [payload.id]);
    if (!resultado.length) {
      return res.status(401).json({ error: 'Usuario no encontrado.' });
    }

    req.user = {
      id: payload.id,
      email: payload.email,
      nombre: resultado[0].nombre
    };

    next();
  } catch (err) {
    console.error('JWT Error:', err);
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
};
