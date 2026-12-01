const prisma = require("../config/prisma");
const { isNonEmptyString, isValidEmail } = require("../utils/validators");

async function create(req, res, next) {
  try {
    const { name, phone, email, cpfCnpj, address } = req.body;
    if (!isNonEmptyString(name) || !isNonEmptyString(phone)) {
      return res.status(400).json({ error: "Nome e telefone são obrigatórios." });
    }
    if (email && !isValidEmail(email)) return res.status(400).json({ error: "E-mail inválido." });
    const client = await prisma.client.create({
      data: { name: name.trim(), phone: phone.trim(), email: email || null, cpfCnpj: cpfCnpj || null, address: address || null }
    });
    return res.status(201).json(client);
  } catch (error) { next(error); }
}

async function list(req, res, next) {
  try {
    const clients = await prisma.client.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { serviceOrders: true } } } });
    return res.json(clients);
  } catch (error) { next(error); }
}

async function getById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const client = await prisma.client.findUnique({ where: { id }, include: { serviceOrders: true } });
    if (!client) return res.status(404).json({ error: "Cliente não encontrado." });
    return res.json(client);
  } catch (error) { next(error); }
}

async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const { name, phone, email, cpfCnpj, address } = req.body;
    if (name !== undefined && !isNonEmptyString(name)) return res.status(400).json({ error: "Nome não pode ficar vazio." });
    if (phone !== undefined && !isNonEmptyString(phone)) return res.status(400).json({ error: "Telefone não pode ficar vazio." });
    if (email && !isValidEmail(email)) return res.status(400).json({ error: "E-mail inválido." });
    const exists = await prisma.client.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Cliente não encontrado." });
    const client = await prisma.client.update({
      where: { id },
      data: { ...(name !== undefined && { name: name.trim() }), ...(phone !== undefined && { phone: phone.trim() }), ...(email !== undefined && { email: email || null }), ...(cpfCnpj !== undefined && { cpfCnpj }), ...(address !== undefined && { address }) }
    });
    return res.json(client);
  } catch (error) { next(error); }
}

async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const exists = await prisma.client.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Cliente não encontrado." });
    const linked = await prisma.serviceOrder.count({ where: { clientId: id } });
    if (linked) return res.status(409).json({ error: "Não é possível excluir: existem ordens de serviço vinculadas a este cliente." });
    await prisma.client.delete({ where: { id } });
    return res.json({ message: "Cliente excluído com sucesso." });
  } catch (error) { next(error); }
}

module.exports = { create, list, getById, update, remove };
