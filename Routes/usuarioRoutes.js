import { Router } from "express";
import multer from "multer";
import path from "path";
import { requerirSesion } from "../Middleware/requerirSesion.js";
import { crearUsuario } from "../Controllers/AuthController.js";
import { IniciarSesion } from "../Controllers/AuthController.js";
import { actualizarUsuario } from "../Controllers/UsuarioController.js";
import { cambiarCorreo } from "../Controllers/UsuarioController.js";
import { cambiarContrasena } from "../Controllers/UsuarioController.js";
import { subirFotoPerfil } from "../Controllers/UsuarioController.js";
import { eliminarCuenta } from "../Controllers/UsuarioController.js";
import { obtenerMiPerfil } from "../Controllers/UsuarioController.js";
import { cerrarSesion } from "../Controllers/AuthController.js";

const router = Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });


router.post("/", crearUsuario);
router.post("/login", IniciarSesion);


router.use(requerirSesion);

router.param("id", (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) {
    return res.status(400).json({ error: "ID de usuario inválido" });
  }

  if (id.toLowerCase() !== String(req.usuarioId)) {
    return res.status(403).json({
      error: "Solo puedes modificar tu propia cuenta",
    });
  }

  return next();
});

router.get("/me", obtenerMiPerfil);
router.post("/logout", cerrarSesion);

router.put("/:id", actualizarUsuario);
router.patch("/:id/foto", upload.single("foto"), subirFotoPerfil);
router.patch("/:id/correo", cambiarCorreo);
router.patch("/:id/contrasena", cambiarContrasena);
router.delete("/:id", eliminarCuenta);

export default router;
