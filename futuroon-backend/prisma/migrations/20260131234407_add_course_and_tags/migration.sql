-- CreateTable
CREATE TABLE "course" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_tag" (
    "id" BIGSERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,

    CONSTRAINT "course_tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_tag_course" (
    "id" BIGSERIAL NOT NULL,
    "curso_id" BIGINT NOT NULL,
    "curso_tag" BIGINT NOT NULL,

    CONSTRAINT "course_tag_course_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "course_tag_course" ADD CONSTRAINT "course_tag_course_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_tag_course" ADD CONSTRAINT "course_tag_course_curso_tag_fkey" FOREIGN KEY ("curso_tag") REFERENCES "course_tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
