import { Usuario } from '../Models/usuarios.js';

export const requerirSesion = async (req, res, next) => {
    const autorizacion = req.get('Authorization') ?? '';
    const token = /^Bearer\s+(\S+)$/i.exec(autorizacion)?.[1];

    if (!token) {
        return res.status(401).json({ error: 'Se requiere un token de sesión' });
    }

    try {
        const usuario = await Usuario.findOne({ token }).select('_id').lean();

        if (!usuario) {
        return res.status(401).json({ error: 'Sesión inválida o cerrada' });
        }

        req.usuarioId = usuario._id;
        req.tokenSesion = token;
        return next();
    } catch (error) {
        return next(error);
    }
};