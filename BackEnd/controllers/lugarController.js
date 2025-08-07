const LugarModel = require('../models/lugarModel');
const lugarModel = new LugarModel();

module.exports = {
  obtenerLugares: async (req, res) => {
    try {
      const lugares = await lugarModel.obtenerLugares();
      return res.json(lugares);
    } catch (error) {
      console.error('Error al obtener lugares:', error);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  obtenerLugarPorId: async (req, res) => {
    try {
      const id = req.params.id;
      const lugar = await lugarModel.obtenerLugarPorId(id);
      if (!lugar) {
        return res.status(404).json({ error: 'Lugar no encontrado' });
      }
      return res.json(lugar);
    } catch (error) {
      console.error('Error al obtener lugar:', error);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  crearLugar: async (req, res) => {
    try {
      const data = req.body;
      if (req.file) {
        const filePath = `/uploads/lugares/${req.file.filename}`;
        data.url = filePath;
      }
      const nuevoId = await lugarModel.crearLugar(data);
      return res.json({ success: true, lugarId: nuevoId });
    } catch (error) {
      console.error('Error al crear lugar:', error);
      return res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
  },
  obtenerResenasLugar: async (req, res) => {
    try {
      const lugarId = req.params.id;
      const resenas = await lugarModel.obtenerResenasPorLugar(lugarId);
      return res.json(resenas);
    } catch (error) {
      console.error('Error al obtener reseñas:', error);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  },
  obtenerLugaresDelUsuario: async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const lugares = await lugarModel.obtenerLugaresDelUsuario(usuarioId);
    return res.json(lugares);
  } catch (error) {
    console.error('Error al obtener lugares del usuario:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
},
actualizarLugar: async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    const actualizado = await lugarModel.actualizarLugar(id, data);

    if (!actualizado) {
      return res.status(404).json({ error: "Lugar no encontrado" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Error al actualizar lugar:', error);
    return res.status(500).json({ error: 'Error al actualizar el lugar' });
  }
},
eliminarLugar: async (req, res) => {
  try {
    const id = req.params.id;

    const eliminado = await lugarModel.eliminarLugar(id);
    if (!eliminado) {
      return res.status(404).json({ error: 'Lugar no encontrado o ya eliminado' });
    }

    return res.json({ success: true, message: 'Lugar eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar lugar:', error);
    return res.status(500).json({ error: 'Error al eliminar el lugar' });
  }
}

};
