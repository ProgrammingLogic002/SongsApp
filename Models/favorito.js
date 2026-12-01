import mongoose from 'mongoose';

const favoritoSchema = new mongoose.Schema({
    lista_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ListaFavoritos',
        required: true
    },
    cancion_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cancion',
        required: true
    },
    posicion: { type: Number, required: true }
}, { versionKey: false });

export const Favorito = mongoose.model('Favorito', favoritoSchema, 'Favorito');