-- CreateTable
CREATE TABLE "personal_information" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "phone" TEXT,
    "birth_date" TIMESTAMP(3),
    "education_level" TEXT,
    "disability" TEXT,
    "gender_identity_id" INTEGER,
    "sexual_orientation_id" INTEGER,
    "ethnicity_id" INTEGER,
    "address_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "personal_information_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "addresses" (
    "id" TEXT NOT NULL,
    "zip_code" TEXT NOT NULL,
    "street" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "complement" TEXT,
    "neighborhood" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ethnic_racial_identification" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "ethnicity" TEXT,

    CONSTRAINT "ethnic_racial_identification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gender_identities" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "gender_identities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sexual_orientations" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "sexual_orientations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "personal_information_user_id_key" ON "personal_information"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "personal_information_cpf_key" ON "personal_information"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "personal_information_address_id_key" ON "personal_information"("address_id");

-- CreateIndex
CREATE UNIQUE INDEX "ethnic_racial_identification_name_key" ON "ethnic_racial_identification"("name");

-- CreateIndex
CREATE UNIQUE INDEX "gender_identities_name_key" ON "gender_identities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "sexual_orientations_name_key" ON "sexual_orientations"("name");

-- AddForeignKey
ALTER TABLE "personal_information" ADD CONSTRAINT "personal_information_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_information" ADD CONSTRAINT "personal_information_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_information" ADD CONSTRAINT "personal_information_gender_identity_id_fkey" FOREIGN KEY ("gender_identity_id") REFERENCES "gender_identities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_information" ADD CONSTRAINT "personal_information_sexual_orientation_id_fkey" FOREIGN KEY ("sexual_orientation_id") REFERENCES "sexual_orientations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_information" ADD CONSTRAINT "personal_information_ethnicity_id_fkey" FOREIGN KEY ("ethnicity_id") REFERENCES "ethnic_racial_identification"("id") ON DELETE SET NULL ON UPDATE CASCADE;
