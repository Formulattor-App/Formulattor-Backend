-- AlterTable
ALTER TABLE "aulas" ADD COLUMN "slug" TEXT;

-- AlterTable
ALTER TABLE "questoes" ADD COLUMN "codigo" TEXT;
ALTER TABLE "questoes" ADD COLUMN "explicacao" TEXT;

-- CreateTable
CREATE TABLE "exercicio_acerto" (
    "usuario_id" INTEGER NOT NULL,
    "questao_id" INTEGER NOT NULL,
    "pontos" INTEGER NOT NULL DEFAULT 10,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exercicio_acerto_pkey" PRIMARY KEY ("usuario_id","questao_id"),
    CONSTRAINT "exercicio_acerto_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "exercicio_acerto_questao_id_fkey" FOREIGN KEY ("questao_id") REFERENCES "questoes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "questoes_aula_id_idx" ON "questoes"("aula_id");

-- CreateIndex
CREATE INDEX "respostas_usuario_id_questao_id_idx" ON "respostas"("usuario_id", "questao_id");

-- CreateIndex
CREATE UNIQUE INDEX "aulas_slug_key" ON "aulas"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "questoes_codigo_key" ON "questoes"("codigo");

-- Normaliza pontuações antigas para que o incremento funcione.
UPDATE "usuario" SET "pontuacao" = 0 WHERE "pontuacao" IS NULL;
