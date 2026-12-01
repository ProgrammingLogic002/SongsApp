import mongoose from 'mongoose';

const listaFavoritosSchema = new mongoose.Schema({
    usuario_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    portada: { type: String, required: true }
}, { versionKey: false });

export const ListaFavoritos = mongoose.model('ListaFavoritos', listaFavoritosSchema, 'ListaFavoritos');
