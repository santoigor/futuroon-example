-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "phone" VARCHAR(255),
    "email" VARCHAR(255),
    "status" VARCHAR(255) NOT NULL,
    "allergies" VARCHAR(255),
    "course_of_interest_id" BIGINT,
    "submitted_documents_id" BIGINT,
    "personal_information_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "submitted_documents" (
    "id" BIGSERIAL NOT NULL,
    "identity_card" BOOLEAN NOT NULL DEFAULT false,
    "proof_of_residence" BOOLEAN NOT NULL DEFAULT false,
    "proof_of_schooling" BOOLEAN NOT NULL DEFAULT false,
    "other" VARCHAR(255),

    CONSTRAINT "submitted_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "relationship" VARCHAR(255),
    "phone" VARCHAR(255),
    "type" VARCHAR(255),

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_contacts" (
    "id" BIGSERIAL NOT NULL,
    "student_id" TEXT NOT NULL,
    "contact_id" BIGINT NOT NULL,

    CONSTRAINT "student_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "students_submitted_documents_id_key" ON "students"("submitted_documents_id");

-- CreateIndex
CREATE UNIQUE INDEX "students_personal_information_id_key" ON "students"("personal_information_id");

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_course_of_interest_id_fkey" FOREIGN KEY ("course_of_interest_id") REFERENCES "course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_submitted_documents_id_fkey" FOREIGN KEY ("submitted_documents_id") REFERENCES "submitted_documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_personal_information_id_fkey" FOREIGN KEY ("personal_information_id") REFERENCES "personal_information"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_contacts" ADD CONSTRAINT "student_contacts_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_contacts" ADD CONSTRAINT "student_contacts_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
