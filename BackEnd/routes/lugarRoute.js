const express = require('express');
const router = express.Router();
const lugarController = require('../controllers/lugarController');
const upload = require('../middlewares/upload');
const authMiddleware = require('../middlewares/authMiddleware'); 

router.get('/obtenerLugares', lugarController.obtenerLugares);
router.get('/mios', authMiddleware, lugarController.obtenerLugaresDelUsuario);
router.get('/:id/resenas', lugarController.obtenerResenasLugar); 
router.get('/:id', lugarController.obtenerLugarPorId);
router.put('/:id', authMiddleware, lugarController.actualizarLugar);
router.delete('/:id', authMiddleware, lugarController.eliminarLugar);

router.post('/', upload.single('photos'), lugarController.crearLugar);

module.exports = router;
