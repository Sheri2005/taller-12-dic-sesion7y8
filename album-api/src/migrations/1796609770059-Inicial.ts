import { MigrationInterface, QueryRunner } from "typeorm";

export class Inicial1796609770059 implements MigrationInterface {
    name = 'Inicial1796609770059'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."usuarios_rol_enum" AS ENUM('admin', 'usuario')`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" SERIAL NOT NULL, "nombre" character varying(80) NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "rol" "public"."usuarios_rol_enum" NOT NULL DEFAULT 'usuario', "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "etiquetas" ("id" SERIAL NOT NULL, "texto" character varying(30) NOT NULL, CONSTRAINT "UQ_d1f8b68504707bf1429b1dd8b37" UNIQUE ("texto"), CONSTRAINT "PK_7ebf44885c27deb39c934e5560b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "fotos" ("id" SERIAL NOT NULL, "titulo" character varying(100) NOT NULL, "descripcion" character varying, "calificacion" double precision NOT NULL DEFAULT '0', "ruta" character varying NOT NULL, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(), "albumId" integer, "autorId" integer, CONSTRAINT "PK_929dc0abc9924e9f2797dbca023" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "albumes" ("id" SERIAL NOT NULL, "nombre" character varying NOT NULL, "descripcion" character varying, CONSTRAINT "UQ_cc6344095f82eeeda3b967f07fd" UNIQUE ("nombre"), CONSTRAINT "PK_a50a199bc857f1f3c006f8ce424" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "fotos_etiquetas_etiquetas" ("fotosId" integer NOT NULL, "etiquetasId" integer NOT NULL, CONSTRAINT "PK_193ac5fe2553e03673960d1fb4a" PRIMARY KEY ("fotosId", "etiquetasId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_00e021e40315eebe0dac55fc9e" ON "fotos_etiquetas_etiquetas"  ("fotosId") `);
        await queryRunner.query(`CREATE INDEX "IDX_127dac7efc78a5c6cee46a360d" ON "fotos_etiquetas_etiquetas"  ("etiquetasId") `);
        await queryRunner.query(`ALTER TABLE "fotos" ADD CONSTRAINT "FK_4aa1fab6d9c1e8c40786b466e5d" FOREIGN KEY ("albumId") REFERENCES "albumes"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "fotos" ADD CONSTRAINT "FK_7247dbd22e9d5d63bcc2ac2ae71" FOREIGN KEY ("autorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "fotos_etiquetas_etiquetas" ADD CONSTRAINT "FK_00e021e40315eebe0dac55fc9e5" FOREIGN KEY ("fotosId") REFERENCES "fotos"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "fotos_etiquetas_etiquetas" ADD CONSTRAINT "FK_127dac7efc78a5c6cee46a360d7" FOREIGN KEY ("etiquetasId") REFERENCES "etiquetas"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "fotos_etiquetas_etiquetas" DROP CONSTRAINT "FK_127dac7efc78a5c6cee46a360d7"`);
        await queryRunner.query(`ALTER TABLE "fotos_etiquetas_etiquetas" DROP CONSTRAINT "FK_00e021e40315eebe0dac55fc9e5"`);
        await queryRunner.query(`ALTER TABLE "fotos" DROP CONSTRAINT "FK_7247dbd22e9d5d63bcc2ac2ae71"`);
        await queryRunner.query(`ALTER TABLE "fotos" DROP CONSTRAINT "FK_4aa1fab6d9c1e8c40786b466e5d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_127dac7efc78a5c6cee46a360d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_00e021e40315eebe0dac55fc9e"`);
        await queryRunner.query(`DROP TABLE "fotos_etiquetas_etiquetas"`);
        await queryRunner.query(`DROP TABLE "albumes"`);
        await queryRunner.query(`DROP TABLE "fotos"`);
        await queryRunner.query(`DROP TABLE "etiquetas"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TYPE "public"."usuarios_rol_enum"`);
    }

}
