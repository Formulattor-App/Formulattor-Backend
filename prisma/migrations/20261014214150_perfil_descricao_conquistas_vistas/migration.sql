-- AlterTable
ALTER TABLE "usuario" ADD COLUMN "descricao" TEXT;

-- CreateTable
CREATE TABLE "conquista" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "icone" TEXT
);

-- CreateTable
CREATE TABLE "conquista_usuario" (
    "usuario_id" INTEGER NOT NULL,
    "conquista_id" INTEGER NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("usuario_id", "conquista_id"),
    CONSTRAINT "conquista_usuario_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "conquista_usuario_conquista_id_fkey" FOREIGN KEY ("conquista_id") REFERENCES "conquista" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "aula_vista" (
    "usuario_id" INTEGER NOT NULL,
    "aula_id" INTEGER NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("usuario_id", "aula_id"),
    CONSTRAINT "aula_vista_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "aula_vista_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "aulas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "conquista_nome_key" ON "conquista"("nome");
