/*
  Warnings:

  - You are about to drop the `cierre_alerta` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "cierre_alerta" DROP CONSTRAINT "cierre_alerta_id_alerta_fkey";

-- DropForeignKey
ALTER TABLE "cierre_alerta" DROP CONSTRAINT "cierre_alerta_id_entrega_fkey";

-- DropTable
DROP TABLE "cierre_alerta";
