// src/prismaClient.js
const { PrismaClient } = require('@prisma/client'); // or './generated/prisma' if you use generated client
const prisma = new PrismaClient();

module.exports = prisma;
