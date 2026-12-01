const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { isValidEmail, isNonEmptyString } = require("../utils/validators");

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!isNonEmptyString(name) || !isValidEmail(email) || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Informe nome, e-mail válido e senha com pelo menos 6 caracteres." });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists) return res.status(409).json({ error: "Este e-mail já está cadastrado." });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name: name.trim(), email: normalizedEmail, password: hashed },
      select: { id: true, name: true, email: true, createdAt: true }
    });
    return res.status(201).json({ message: "Usuário cadastrado com sucesso.", user });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || typeof password !== "string") {
      return res.status(400).json({ error: "Informe e-mail e senha válidos." });
    }
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "E-mail ou senha incorretos." });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "8h" });
    return res.json({
      message: "Login realizado com sucesso.",
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) { next(error); }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) return res.status(400).json({ error: "Informe um e-mail válido." });
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    // Resposta genérica evita revelar se o e-mail está cadastrado.
    if (!user) return res.json({ message: "Se o e-mail estiver cadastrado, será possível redefinir a senha." });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    await prisma.passwordResetToken.create({
      data: { token: tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) }
    });
    // Para esta atividade acadêmica, o token é retornado para permitir testes sem serviço de e-mail.
    return res.json({
      message: "Solicitação registrada. Em produção, o token seria enviado por e-mail.",
      resetToken: rawToken,
      expiresInMinutes: 30
    });
  } catch (error) { next(error); }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    if (typeof token !== "string" || typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({ error: "Informe o token e uma nova senha com pelo menos 6 caracteres." });
    }
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const reset = await prisma.passwordResetToken.findUnique({ where: { token: tokenHash } });
    if (!reset || reset.used || reset.expiresAt < new Date()) {
      return res.status(400).json({ error: "Token inválido, expirado ou já utilizado." });
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: reset.userId }, data: { password: hashed } }),
      prisma.passwordResetToken.update({ where: { id: reset.id }, data: { used: true } })
    ]);
    return res.json({ message: "Senha redefinida com sucesso." });
  } catch (error) { next(error); }
}

module.exports = { register, login, forgotPassword, resetPassword };
