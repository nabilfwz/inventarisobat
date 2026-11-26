const express = require("express");
const router = express.Router();
const obatController = require("../controllers/obatController.js");

router.get("/riwayat", obatController.getRiwayatStok);
router.get("/", obatController.getAllObat);
router.get("/:id", obatController.getObatById);
router.post("/", obatController.createObat);
router.put("/:id", obatController.updateObat);
router.delete("/:id", obatController.deleteObat);
router.post("/:id/stok", obatController.catatTransaksiStok);

module.exports = router;
