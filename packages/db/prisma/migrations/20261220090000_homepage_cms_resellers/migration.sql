-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'RESELLER';

-- CreateEnum
CREATE TYPE "PackageRequestStatus" AS ENUM ('PENDING', 'CONTACTED', 'ACTIVATED', 'CANCELLED');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "username" TEXT;

-- AlterTable
ALTER TABLE "master_products" ADD COLUMN "uploaded_by_id" TEXT;

-- CreateTable
CREATE TABLE "homepage_content" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "content" JSONB NOT NULL DEFAULT '{}',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepage_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_requests" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "package_key" TEXT NOT NULL,
    "package_name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "shop_name" TEXT,
    "shop_slug" TEXT,
    "note" TEXT,
    "status" "PackageRequestStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "package_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "master_products_uploaded_by_id_idx" ON "master_products"("uploaded_by_id");

-- CreateIndex
CREATE INDEX "package_requests_status_created_at_idx" ON "package_requests"("status", "created_at");

-- CreateIndex
CREATE INDEX "package_requests_user_id_idx" ON "package_requests"("user_id");

-- AddForeignKey
ALTER TABLE "master_products" ADD CONSTRAINT "master_products_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_requests" ADD CONSTRAINT "package_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Singleton guard (same pattern as site_settings / about_content)
ALTER TABLE "homepage_content" ADD CONSTRAINT "homepage_content_singleton" CHECK ("id" = 'singleton');

-- Default Bangla FAQs for the homepage (only when the FAQ table is still empty;
-- admins edit or delete them from the dashboard afterwards).
INSERT INTO "faqs" ("id", "question", "answer", "category", "sort_order", "is_active", "created_at", "updated_at")
SELECT gen_random_uuid()::text, v.q, v.a, 'হোমপেজ', v.o, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (VALUES
  ('শুরু করতে কি টাকা লাগবে?', 'না, স্টার্টার প্যাকেজে একদম ফ্রিতে শুরু করতে পারবেন। কোনো স্টক কিনতে হবে না — অর্ডার পেলে আমরাই প্রোডাক্ট প্যাকিং করে কাস্টমারের কাছে পাঠিয়ে দিই। চাইলে পরে প্রিমিয়াম প্যাকেজ নিয়ে হোলসেল দামে প্রোডাক্ট নিতে পারবেন।', 1),
  ('লাভের টাকা কখন আর কিভাবে তুলব?', 'অর্ডার ডেলিভারি সম্পন্ন হলে আপনার লাভ সরাসরি ওয়ালেটে জমা হয়। ওয়ালেট থেকে বিকাশ, নগদ বা ব্যাংকে উত্তোলনের রিকোয়েস্ট দিলেই টাকা পাঠিয়ে দেওয়া হয়।', 2),
  ('ডেলিভারি চার্জ ও সময় কত?', 'ঢাকার ভেতরে সাধারণত ১-২ দিন এবং ঢাকার বাইরে ২-৩ দিনের মধ্যে ডেলিভারি হয়। ডেলিভারি চার্জ এলাকা অনুযায়ী অর্ডার করার সময় দেখানো হয়।', 3),
  ('পণ্যে সমস্যা থাকলে কী করব?', 'পণ্যে কোনো ত্রুটি বা ভুল পণ্য গেলে ডেলিভারির পর দ্রুত আমাদের হেল্পলাইনে জানান। যাচাই করে পণ্যটি পরিবর্তন বা রিটার্নের ব্যবস্থা করা হবে।', 4),
  ('নিজের ফেসবুক পেজ না থাকলেও কি পারব?', 'হ্যাঁ, পারবেন। ফেসবুক পেজ ছাড়াও আপনার ফ্রি ওয়েবসাইট লিংক, মেসেঞ্জার, হোয়াটসঅ্যাপ বা পরিচিতদের মাধ্যমে বিক্রি করতে পারবেন। পেজ খোলা ও মার্কেটিংয়ের জন্য আমরা গাইডও দিই।', 5),
  ('কিভাবে বিক্রি শুরু করব?', 'ফ্রিতে অ্যাকাউন্ট খুলুন, একটি প্যাকেজ বেছে নিন — অনুমোদনের পর আপনার স্টোর নিজস্ব সাবডোমেইনে সাথে সাথে চালু হয়ে যাবে।', 6),
  ('আমার কি নিজের প্রোডাক্ট লাগবে?', 'না! আমাদের প্ল্যাটফর্মে থাকা শত শত যাচাইকৃত পাইকারি ও ড্রপশিপিং প্রোডাক্ট কোনো স্টক না কিনেই সরাসরি বিক্রি করতে পারবেন।', 7),
  ('পেআউট কিভাবে কাজ করে?', 'অর্ডার ডেলিভারি সম্পন্ন হওয়ার সাথে সাথে আপনার লাভের অংশ আপনার ওয়ালেটে জমা হয় এবং বিকাশ, নগদ বা ব্যাংকে উত্তোলন করতে পারবেন।', 8),
  ('নিজের ডোমেইন ব্যবহার করা যাবে?', 'হ্যাঁ, সাথে সাথে ফ্রি সাবডোমেইন পাবেন এবং প্রিমিয়াম প্যাকেজে আপনার নিজস্ব ডোমেইন SSL সহ যুক্ত করতে পারবেন।', 9),
  ('প্রোডাক্ট ডেলিভারি কে করে?', 'আমাদের ফুলফিলমেন্ট টিম প্যাকেজিং থেকে শুরু করে স্টেডফাস্ট, পাঠাও ও রেডএক্স এর মাধ্যমে আপনার ব্র্যান্ডের নামে কাস্টমারের কাছে ডেলিভারি পৌঁছে দেয়।', 10)
) AS v(q, a, o)
WHERE NOT EXISTS (SELECT 1 FROM "faqs");
