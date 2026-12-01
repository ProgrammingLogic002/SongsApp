import { Genero } from "../Models/genero.js";

export const obtenerGeneros = async (req, res, next) => {
    try {
        const generos = await Genero.find().sort({ nombre: 1 }).lean();
        return res.status(200).json(generos);
    } catch (error) {
        return next(error);
    }
    };

    export const crearGenero = async (req, res, next) => {
    try {
        const nombre =
        typeof req.body?.nombre === "string" ? req.body.nombre.trim() : "";

        if (!nombre) {
        return res
            .status(400)
            .json({ error: "El nombre del género es obligatorio" });
        }

        const genero = await Genero.create({ nombre });
        return res.status(201).json(genero);
    } catch (error) {
        return next(error);
    }
};
