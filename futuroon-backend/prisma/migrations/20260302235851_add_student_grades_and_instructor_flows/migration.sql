-- CreateTable
CREATE TABLE "student_grades" (
    "id" TEXT NOT NULL,
    "class_assessment_id" TEXT NOT NULL,
    "enrollment_id" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "feedback" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_grades_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "student_grades_class_assessment_id_enrollment_id_key" ON "student_grades"("class_assessment_id", "enrollment_id");

-- AddForeignKey
ALTER TABLE "student_grades" ADD CONSTRAINT "student_grades_class_assessment_id_fkey" FOREIGN KEY ("class_assessment_id") REFERENCES "class_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_grades" ADD CONSTRAINT "student_grades_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
