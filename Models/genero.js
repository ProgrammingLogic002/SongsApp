import mongoose from 'mongoose';

const generoSchema = new mongoose.Schema({
    nombre: { type: String, required: true }
}, { versionKey: false });

export const Genero = mongoose.model('Genero', generoSchema, 'Genero');