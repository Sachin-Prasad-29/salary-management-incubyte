import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796479964856 implements MigrationInterface {
  name = 'InitialSchema1796479964856';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "salary_history" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "employee_id" uuid NOT NULL, "previous_salary" numeric(14,2), "new_salary" numeric(14,2) NOT NULL, "currency" character(3) NOT NULL, "effective_date" date NOT NULL, "reason" character varying(200) NOT NULL, "changed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_796fc91fc02d8e1b35a08c3de32" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d1cfe56a629fd02ed9c76de10d" ON "salary_history"  ("employee_id", "effective_date") `,
    );
    await queryRunner.query(
      `CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "employee_code" character varying(20) NOT NULL, "full_name" character varying(150) NOT NULL, "email" character varying(255) NOT NULL, "job_title" character varying(100) NOT NULL, "department" character varying(100) NOT NULL, "country" character(2) NOT NULL, "currency" character(3) NOT NULL, "employment_type" character varying(20) NOT NULL, "hire_date" date NOT NULL, "salary" numeric(14,2) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_56162b5f24af743a154680684f5" UNIQUE ("employee_code"), CONSTRAINT "UQ_765bc1ac8967533a04c74a9f6af" UNIQUE ("email"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a779b82133c4c3e3cb61c9c806" ON "employees"  ("job_title") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a927eecda70146bdf59674d939" ON "employees"  ("department") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a3ef94443aea823b546594c7d7" ON "employees"  ("country") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_65330b6a039c8ce8a1e5c99beb" ON "employees"  ("country", "job_title") `,
    );
    await queryRunner.query(
      `ALTER TABLE "salary_history" ADD CONSTRAINT "FK_c70621f2e600c3f966898714db3" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "salary_history" DROP CONSTRAINT "FK_c70621f2e600c3f966898714db3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_65330b6a039c8ce8a1e5c99beb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a3ef94443aea823b546594c7d7"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a927eecda70146bdf59674d939"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a779b82133c4c3e3cb61c9c806"`,
    );
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d1cfe56a629fd02ed9c76de10d"`,
    );
    await queryRunner.query(`DROP TABLE "salary_history"`);
  }
}
