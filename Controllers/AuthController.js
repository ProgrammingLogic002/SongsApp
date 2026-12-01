import {Usuario} from '../Models/usuarios.js';
import { randomUUID } from 'node:crypto';
import { ListaFavoritos } from '../Models/listaFavoritos.js';

export const crearUsuario = async (req, res) => {
    try {
        const { nombre, apodo, correo, contrasena, genero } = req.body;

        if (!nombre || !apodo || !correo || !contrasena || !genero) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const nuevoUsuario = new Usuario({
            nombre,
            apodo,
            correo,
            contrasena,
            genero
        });
        await nuevoUsuario.save();

        await ListaFavoritos.updateOne(
        { usuario_id: nuevoUsuario._id },
        { $setOnInsert: { portada: 'default.png' } },
        { upsert: true, runValidators: true }
        );

        return res.status(201).json({
        message: 'Usuario creado correctamente',
        usuario: {
            id: nuevoUsuario._id,
            nombre: nuevoUsuario.nombre,
            apodo: nuevoUsuario.apodo,
            correo: nuevoUsuario.correo,
        },
        });
    } catch (error) {
        console.error('Error al crear el usuario:', error);
        res.status(500).json({ error: 'Error al crear el usuario' });
    }
}

export const cerrarSesion = async (req, res, next) => {
    try {
        await Usuario.updateOne(
        { _id: req.usuarioId, token: req.tokenSesion },
        { $unset: { token: '' } }
        );

        return res.status(204).end();
    } catch (error) {
        return next(error);
    }
};

export const IniciarSesion = async (req, res) => {
    try {
        const { correo, contrasena } = req.body;

        if (!correo || !contrasena) {
            return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
        }

        const usuario = await Usuario.findOne({ correo });
        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        if (usuario.contrasena !== contrasena) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }
        
        const token = randomUUID();

        await Usuario.updateOne(
        { _id: usuario._id },
        { $set: { token } }
        );

        return res.status(200).json({
        message: 'Inicio de sesión exitoso',
        usuario: {
            id: usuario._id,
            nombre: usuario.nombre,
            token,
        },
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
    
}