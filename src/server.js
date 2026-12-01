require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET não configurado. Crie o arquivo .env com base em .env.example.");
  process.exit(1);
}

const app = require("./app");
const prisma = require("./config/prisma");
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Sistema GTI API disponível em http://localhost:${PORT}`);
});

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
