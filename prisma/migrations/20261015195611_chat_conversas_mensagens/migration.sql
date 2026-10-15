-- CreateTable
CREATE TABLE "conversa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT,
    "tipo" TEXT NOT NULL DEFAULT 'direta',
    "publica" BOOLEAN NOT NULL DEFAULT false,
    "codigo_convite" TEXT,
    "criador_id" INTEGER,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "participante" (
    "conversa_id" INTEGER NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("conversa_id", "usuario_id"),
    CONSTRAINT "participante_conversa_id_fkey" FOREIGN KEY ("conversa_id") REFERENCES "conversa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "participante_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mensagem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "conversa_id" INTEGER NOT NULL,
    "autor_id" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "mensagem_conversa_id_fkey" FOREIGN KEY ("conversa_id") REFERENCES "conversa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "mensagem_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "conversa_codigo_convite_key" ON "conversa"("codigo_convite");

-- CreateIndex
CREATE INDEX "participante_usuario_id_idx" ON "participante"("usuario_id");

-- CreateIndex
CREATE INDEX "mensagem_conversa_id_id_idx" ON "mensagem"("conversa_id", "id");
