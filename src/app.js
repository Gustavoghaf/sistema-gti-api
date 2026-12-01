const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const clientRoutes = require("./routes/clientRoutes");
const serviceOrderRoutes = require("./routes/serviceOrderRoutes");
const authenticateToken = require("./middlewares/auth");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({
  name: "Sistema GTI API",
  version: "1.0.0",
  status: "online",
  endpoints: { auth: "/api/auth", clients: "/api/clients", serviceOrders: "/api/service-orders" }
}));

app.use("/api/auth", authRoutes);
app.use("/api/clients", authenticateToken, clientRoutes);
app.use("/api/service-orders", authenticateToken, serviceOrderRoutes);

app.use((req, res) => res.status(404).json({ error: "Rota não encontrada." }));

app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === "P2002") return res.status(409).json({ error: "Já existe um registro com esse valor único." });
  if (error.code === "P2025") return res.status(404).json({ error: "Registro não encontrado." });
  return res.status(500).json({ error: "Erro interno do servidor." });
});

module.exports = app;
