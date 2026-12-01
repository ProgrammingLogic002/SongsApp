import { Router } from 'express';
import { requerirSesion } from '../Middleware/requerirSesion.js';
import {
    obtenerFavoritos,
    agregarAFavoritos,
    quitarDeFavoritos,
    cambiarOrdenFavoritos,
    modificarPortadaLista,
    reproducirEnOrden,
} from '../Controllers/FavoritoController.js';

const router = Router();

router.use(requerirSesion);

router.get('/', requerirSesion, obtenerFavoritos);
router.post('/', requerirSesion, agregarAFavoritos);
router.delete('/:cancionId', requerirSesion, quitarDeFavoritos);
router.put('/orden', requerirSesion, cambiarOrdenFavoritos);
router.put('/portada', requerirSesion, modificarPortadaLista);
router.get('/reproducir', requerirSesion, reproducirEnOrden);

export default router;