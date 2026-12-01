import { Favorito } from '../Models/favorito.js';
import { ListaFavoritos } from '../Models/listaFavoritos.js';
import { Cancion } from '../Models/cancion.js';

export const obtenerFavoritos = async (req, res, next) => {
    try {
        const lista = await ListaFavoritos.findOne({
        usuario_id: req.usuarioId,
        }).lean();

        if (!lista) {
        return res.status(200).json({ lista: null });
        }

    const favoritos = await Favorito.find({ lista_id: lista._id })
        .sort({ posicion: 1, _id: 1 })
        .populate({
            path: 'cancion_id',
            model: Cancion,
            select: 'nombre autor',
        })
        .lean();

        const canciones = favoritos
        .filter((favorito) => favorito.cancion_id)
        .map((favorito) => ({
            favoritoId: favorito._id,
            cancionId: favorito.cancion_id._id,
            nombre: favorito.cancion_id.nombre,
            autor: favorito.cancion_id.autor,
            posicion: favorito.posicion,
        }));

        return res.status(200).json({
        lista: { listaId: lista._id, portada: lista.portada, canciones },
        });
    } catch (error) {
        return next(error);
    }
};
// 2. Agregar una canción
const esIdValido = (id) =>
    typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);

    export const agregarAFavoritos = async (req, res, next) => {
    try {
        const { cancionId } = req.body ?? {};

        if (!esIdValido(cancionId)) {
        return res.status(400).json({ error: 'cancionId no es válido' });
        }

        const cancion = await Cancion.exists({ _id: cancionId });


        const lista = await ListaFavoritos.findOneAndUpdate(
        { usuario_id: req.usuarioId },
        { $setOnInsert: { portada: 'default.png' } },
        { upsert: true, new: true, runValidators: true }
        ).select('_id').lean();

        

        if (!cancion) {
        return res.status(404).json({ error: 'Canción no encontrada' });
        }

        const filtros = { lista_id: lista._id, cancion_id: cancionId };

        if (await Favorito.exists(filtros)) {
        return res.status(409).json({ error: 'La canción ya está en favoritos' });
        }

        const ultimo = await Favorito.findOne({ lista_id: lista._id })
        .sort({ posicion: -1 })
        .select('posicion')
        .lean();

        const favorito = await Favorito.create({
        ...filtros,
        posicion: (ultimo?.posicion ?? 0) + 1,
        });

        return res.status(201).json({
        favoritoId: favorito._id,
        cancionId: favorito.cancion_id,
        posicion: favorito.posicion,
        });
    } catch (error) {
        return next(error);
    }
};
// 3. Quitar una canción
export const quitarDeFavoritos = async (req, res, next) => {
    try {
        const { cancionId } = req.params;

        if (!esIdValido(cancionId)) {
        return res.status(400).json({ error: 'cancionId no es válido' });
        }

        const lista = await ListaFavoritos.findOne({
        usuario_id: req.usuarioId,
        }).select('_id').lean();

        if (!lista) {
        return res.status(404).json({ error: 'No tienes una lista de favoritos' });
        }

        const resultado = await Favorito.deleteOne({
        lista_id: lista._id,
        cancion_id: cancionId,
        });

        if (resultado.deletedCount === 0) {
        return res.status(404).json({ error: 'La canción no está en tus favoritos' });
        }

        return res.status(204).end();
    } catch (error) {
        return next(error);
    }
};

// 4. Cambiar el orden
export const cambiarOrdenFavoritos = async (req, res, next) => {
    try {
        const { nuevoOrden } = req.body ?? {};

        if (!Array.isArray(nuevoOrden) || !nuevoOrden.every(esIdValido)) {
        return res.status(400).json({
            error: 'nuevoOrden debe ser un arreglo de IDs de favoritos',
        });
        }

        const ids = nuevoOrden.map((id) => id.toLowerCase());
        const idsUnicos = new Set(ids);

        if (idsUnicos.size !== ids.length) {
        return res.status(400).json({ error: 'Hay IDs repetidos en nuevoOrden' });
        }

        const lista = await ListaFavoritos.findOne({
        usuario_id: req.usuarioId,
        }).select('_id').lean();

        if (!lista) {
        return res.status(404).json({ error: 'No tienes una lista de favoritos' });
        }

        const favoritos = await Favorito.find({ lista_id: lista._id })
        .select('_id')
        .lean();

        if (
        favoritos.length !== ids.length ||
        favoritos.some(({ _id }) => !idsUnicos.has(String(_id)))
        ) {
        return res.status(409).json({
            error: 'La lista cambió o el orden está incompleto. Consulta tus favoritos de nuevo.',
        });
        }

        if (ids.length > 0) {
        await Favorito.bulkWrite(
            ids.map((id, indice) => ({
            updateOne: {
                filter: { _id: id, lista_id: lista._id },
                update: { $set: { posicion: indice + 1 } },
            },
            }))
        );
        }

        return res.status(200).json({ mensaje: 'Orden actualizado' });
    } catch (error) {
        return next(error);
    }
};

// 5. Modificar la portada de la lista
export const modificarPortadaLista = async (req, res, next) => {
    try {
        const { rutaImagen } = req.body ?? {};

        if (typeof rutaImagen !== 'string' || !rutaImagen.trim()) {
        return res.status(400).json({ error: 'rutaImagen es obligatoria' });
        }

        const lista = await ListaFavoritos.findOneAndUpdate(
        { usuario_id: req.usuarioId },
        { $set: { portada: rutaImagen.trim() } },
        { new: true, runValidators: true }
        ).select('_id portada').lean();

        if (!lista) {
        return res.status(404).json({ error: 'No tienes una lista de favoritos' });
        }

        return res.status(200).json({ listaId: lista._id, portada: lista.portada });
    } catch (error) {
        return next(error);
    }
};

// 6. Reproducir las canciones en orden
export const reproducirEnOrden = async (req, res, next) => {
    try {
        const lista = await ListaFavoritos.findOne({
        usuario_id: req.usuarioId,
        }).select('_id').lean();

        if (!lista) {
        return res.status(200).json({ audios: [] });
        }

        const favoritos = await Favorito.find({ lista_id: lista._id })
        .sort({ posicion: 1, _id: 1 })
        .populate({
            path: 'cancion_id',
            model: Cancion,
            select: 'archivo_audio',
        })
        .lean();

        const audios = favoritos
        .map(({ cancion_id }) => cancion_id?.archivo_audio)
        .filter(Boolean);

        return res.status(200).json({ audios });
    } catch (error) {
        return next(error);
    }
};