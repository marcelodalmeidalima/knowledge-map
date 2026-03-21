-- CreateTable
CREATE TABLE "weight_options" (
    "id" INTEGER NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "weight_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_level_options" (
    "id" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "knowledge_level_options_pkey" PRIMARY KEY ("id","type")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "health_ranges" (
    "weight_id" INTEGER NOT NULL,
    "level" TEXT NOT NULL,
    "min_percent" INTEGER,
    "max_percent" INTEGER,

    CONSTRAINT "health_ranges_pkey" PRIMARY KEY ("weight_id","level")
);

-- AddForeignKey
ALTER TABLE "health_ranges" ADD CONSTRAINT "health_ranges_weight_id_fkey" FOREIGN KEY ("weight_id") REFERENCES "weight_options"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
