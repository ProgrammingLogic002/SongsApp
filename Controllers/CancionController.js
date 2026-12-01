import { Cancion } from '../Models/cancion.js';
import { Genero } from '../Models/genero.js';

export const obtenerCancionesDisponibles = async (req, res) => {
    try {
        const canciones = await Cancion.find();
        res.status(200).json(canciones);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al obtener las canciones", error: error.message });
    }
};

// 2. Crear una nueva canción
export const crearCancion = async (req, res) => {
    try {
        const { nombre, autor, portada, archivo_audio, genero } = req.body;
        
        const nuevaCancion = new Cancion({ 
            nombre, 
            autor, 
            portada, 
            archivo_audio, 
            genero_id 
        });

        await nuevaCancion.save();
        res.status(201).json({ mensaje: "Canción creada correctamente", cancion: nuevaCancion });
    } catch (error) {
        res.status(400).json({ mensaje: "Error al crear la canción", error: error.message });
    }
};

// 3. Agrupar por género
//falto reproducir lista de canciones 
export const agruparPorGenero = async (req, res, next) => {
    try {
        const grupos = await Cancion.aggregate([
        {
            $group: {
            _id: '$genero_id',
            canciones: { $push: '$$ROOT' },
            },
        },
        {
            $lookup: {
            from: Genero.collection.name,
            localField: '_id',
            foreignField: '_id',
            as: 'genero',
            },
        },
        { $unwind: '$genero' },
        {
            $project: {
            _id: 1,
            generoNombre: '$genero.nombre',
            canciones: 1,
            },
        },
        { $sort: { generoNombre: 1 } },
        ]);

        return res.status(200).json(grupos);
    } catch (error) {
        return next(error);
    }
};

// 4. Obtener datos por ID
export const obtenerDatosCancion = async (req, res) => {
    try {
        const { id } = req.params;
        const cancion = await Cancion.findById(id);
        if (!cancion) {
            return res.status(404).json({ mensaje: "Canción no encontrada" });
        }
        res.status(200).json(cancion);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al buscar la canción", error: error.message });
    }
};

// 5. Ruta de audio
export const obtenerRutaAudio = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!/^[a-f0-9]{24}$/i.test(id)) {
        return res.status(400).json({ mensaje: 'ID de canción inválido' });
        }

        const cancion = await Cancion.findById(id)
        .select('archivo_audio')
        .lean();

        if (!cancion) {
        return res.status(404).json({ mensaje: 'Canción no encontrada' });
        }

        return res.status(200).json({
        rutaAudio: cancion.archivo_audio ?? null,
        });
    } catch (error) {
        return next(error);
    }
};

//falto crear lista