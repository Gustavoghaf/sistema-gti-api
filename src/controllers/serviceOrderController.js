const prisma = require("../config/prisma");
const { isNonEmptyString } = require("../utils/validators");
const validStatuses = ["ABERTA", "EM_ANALISE", "AGUARDANDO_APROVACAO", "EM_ANDAMENTO", "CONCLUIDA", "CANCELADA"];

async function create(req, res, next) {
  try {
    const { clientId, equipmentType, equipmentBrand, equipmentModel, reportedProblem, diagnosis, serviceDescription, status, estimatedValue, finalValue } = req.body;
    if (!Number.isInteger(Number(clientId)) || Number(clientId) < 1 || !isNonEmptyString(equipmentType) || !isNonEmptyString(reportedProblem)) {
      return res.status(400).json({ error: "Cliente, tipo de equipamento e problema relatado são obrigatórios." });
    }
    if (status && !validStatuses.includes(status)) return res.status(400).json({ error: "Status inválido.", validStatuses });
    const client = await prisma.client.findUnique({ where: { id: Number(clientId) } });
    if (!client) return res.status(404).json({ error: "Cliente informado não encontrado." });
    const order = await prisma.serviceOrder.create({
      data: { clientId: Number(clientId), equipmentType: equipmentType.trim(), equipmentBrand, equipmentModel, reportedProblem: reportedProblem.trim(), diagnosis, serviceDescription, status: status || "ABERTA", estimatedValue: estimatedValue == null ? null : Number(estimatedValue), finalValue: finalValue == null ? null : Number(finalValue) },
      include: { client: true }
    });
    return res.status(201).json(order);
  } catch (error) { next(error); }
}

async function list(req, res, next) {
  try {
    const orders = await prisma.serviceOrder.findMany({ orderBy: { createdAt: "desc" }, include: { client: { select: { id: true, name: true, phone: true } } } });
    return res.json(orders);
  } catch (error) { next(error); }
}

async function getById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const order = await prisma.serviceOrder.findUnique({ where: { id }, include: { client: true } });
    if (!order) return res.status(404).json({ error: "Ordem de serviço não encontrada." });
    return res.json(order);
  } catch (error) { next(error); }
}

async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const exists = await prisma.serviceOrder.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Ordem de serviço não encontrada." });
    const data = { ...req.body };
    delete data.id; delete data.createdAt; delete data.updatedAt; delete data.client;
    if (data.clientId !== undefined) {
      data.clientId = Number(data.clientId);
      const client = await prisma.client.findUnique({ where: { id: data.clientId } });
      if (!client) return res.status(404).json({ error: "Cliente informado não encontrado." });
    }
    if (data.status && !validStatuses.includes(data.status)) return res.status(400).json({ error: "Status inválido.", validStatuses });
    for (const field of ["equipmentType", "reportedProblem"]) {
      if (data[field] !== undefined && !isNonEmptyString(data[field])) return res.status(400).json({ error: `${field} não pode ficar vazio.` });
    }
    for (const field of ["estimatedValue", "finalValue"]) {
      if (data[field] !== undefined && data[field] !== null) {
        data[field] = Number(data[field]);
        if (!Number.isFinite(data[field]) || data[field] < 0) return res.status(400).json({ error: `${field} deve ser um número maior ou igual a zero.` });
      }
    }
    const order = await prisma.serviceOrder.update({ where: { id }, data, include: { client: true } });
    return res.json(order);
  } catch (error) { next(error); }
}

async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "ID inválido." });
    const exists = await prisma.serviceOrder.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Ordem de serviço não encontrada." });
    await prisma.serviceOrder.delete({ where: { id } });
    return res.json({ message: "Ordem de serviço excluída com sucesso." });
  } catch (error) { next(error); }
}

module.exports = { create, list, getById, update, remove };
