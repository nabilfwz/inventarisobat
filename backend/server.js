const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const obatRoutes = require("./routes/obatRoute.js");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use("/api/obat", obatRoutes);

const PORT = 3001;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Inventaris Obat berjalan di http://localhost:${PORT}`);
  });
