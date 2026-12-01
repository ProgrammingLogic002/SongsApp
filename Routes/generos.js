import { Router } from "express";
import {
  obtenerGeneros,
  crearGenero,
} from "../Controllers/GeneroController.js";

const router = Router();

router.get("/", obtenerGeneros);
router.post("/", crearGenero);

export default router;
