-- CreateTable
CREATE TABLE "aulas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT,
    "materia_id" INTEGER NOT NULL,
    "contexto" TEXT,
    "conteudo_1" TEXT,
    "conteudo_2" TEXT,
    CONSTRAINT "aulas_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "materias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "matriculas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuario_id" INTEGER NOT NULL,
    "materia_id" INTEGER NOT NULL,
    "data_matricula" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "matriculas_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "matriculas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "questoes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "materia_id" INTEGER NOT NULL,
    "enunciado" TEXT NOT NULL,
    "aula_id" INTEGER NOT NULL,
    CONSTRAINT "questoes_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "aulas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "questoes_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "respostas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuario_id" INTEGER NOT NULL,
    "questao_id" INTEGER NOT NULL,
    "respperg_id" INTEGER NOT NULL,
    "dataresposta" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "respostas_questao_id_fkey" FOREIGN KEY ("questao_id") REFERENCES "questoes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "respostas_respperg_id_fkey" FOREIGN KEY ("respperg_id") REFERENCES "respperg" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "respostas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "respperg" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "questao_id" INTEGER NOT NULL,
    "resposta" TEXT NOT NULL,
    "verdadeira" BOOLEAN NOT NULL,
    CONSTRAINT "respperg_questao_id_fkey" FOREIGN KEY ("questao_id") REFERENCES "questoes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "datanascimento" DATETIME,
    "pontuacao" INTEGER DEFAULT 0,
    "settings" JSONB,
    "email_amizades" JSONB NOT NULL,
    "admin" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "pedidoAmizade" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email_destinatario" TEXT,
    "email_remetente" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE INDEX "pedidoAmizade_email_destinatario_idx" ON "pedidoAmizade"("email_destinatario");

-- CreateIndex
CREATE UNIQUE INDEX "pedidoAmizade_email_remetente_email_destinatario_key" ON "pedidoAmizade"("email_remetente", "email_destinatario");
