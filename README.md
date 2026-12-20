# Commercial E-Commerce Reseller & Training Platform

> **"Learn by running a real business."**  
> A multi-tenant commercial e-commerce platform where students operate real reseller stores, sell real physical products supplied centrally by the institute, collect real customer reviews and net revenues, and progress through a structured, event-driven learning curriculum.

---

## 🌟 Overview

The platform bridges theoretical e-commerce education with live commercial operations:
- **Central Master Catalog:** The institute manages product sourcing, base wholesale pricing, and central fulfillment logistics.
- **Multi-Tenant Student Stores:** Students customize their storefront branding, set retail prices, market products, and earn real net profits.
- **Real Customer Experience:** End-consumers interact with high-speed storefronts, make real payments, and receive delivered physical items.
- **Tri-Dimensional Verified Reviews:** Customer ratings are cleanly separated across **Product Quality**, **Store Service**, and **Delivery Speed** with `✓ Verified Purchase` badges.
- **Event-Driven Gamification:** Key business events (`StorePublished`, `OrderDelivered`, `RevenueMilestoneReached`) automatically trigger career level progression from **Store Starter** to **Top Performer**.

---

## 📚 Documentation

Detailed specifications and architectural documents are located in the [`docs/`](docs/) directory:

- [**Business Logic Architecture (`docs/business_logic.md`)](docs/business_logic.md) - Platform concept, business model, actor responsibilities, pricing logic, and training philosophy.
- [**Requirement Analysis (`docs/requirement_analysis.md`)](docs/requirement_analysis.md) - Software Requirements Specification (SRS), functional/non-functional requirements, data domain models, and sequence workflows.
- [**Product Requirements Document (`docs/prd.md`)](docs/prd.md) - Engineering PRD, PostgreSQL 16 DDL schema, REST/Headless API contracts, and event-driven messaging topology.

---

## 🚀 Key Modules & Architecture

```mermaid
flowchart TD
    Institute["Platform / Institute (Supplier & Operator)"]
    StudentStore["Student Reseller Storefronts (Multi-Tenant)"]
    Customer["Real Customers (Buyers)"]
    EventEngine["Event-Driven Gamification & Analytics Engine"]

    Institute -->|Master Catalog & Wholesale Base Cost| StudentStore
    StudentStore -->|Branded Stores & Custom Markup| Customer
    Customer -->|Orders & Payments| Institute
    Institute -->|Warehouse Dispatch & Delivery| Customer
    Customer -->|Verified 3D Feedback & Events| EventEngine
    EventEngine -->|XP, Level Progression & Net Profits| StudentStore
```

---

## 🛠 Tech Stack

A modern, lightweight monorepo — modular monolith, no microservices/broker overhead. Full rationale in [`docs/tech_stack.md`](docs/tech_stack.md).

- **Monorepo:** pnpm workspaces + Turborepo
- **Backend:** NestJS (TypeScript) modular monolith, Prisma ORM
- **Storefront:** Next.js 14+ (App Router, TailwindCSS)
- **Dashboards:** Vite + React SPA (Student & Institute Admin portals)
- **Database:** PostgreSQL 16, multi-tenant via `store_id` scoping
- **Caching, Sessions & Jobs:** Redis 7 + BullMQ
- **Events:** In-process domain events (`@nestjs/event-emitter`)
- **Storage:** MinIO (S3-compatible object storage)
- **Deployment:** Docker Compose on a self-hosted VPS, behind Caddy

---

## 📄 License

This project is proprietary and maintained for commercial reseller training operations.

---

## 🇧🇩 হোমপেজ কন্টেন্ট, প্যাকেজ পপআপ, চ্যাটবট ও রিসেলার (নতুন)

**ডেপ্লয়ের পর একবার:** `pnpm --filter @repo/db migrate:deploy` (মাইগ্রেশন `20261220090000_homepage_cms_resellers`) চালান, তারপর API রিস্টার্ট করুন — API চালু হওয়ার সময় নতুন `RESELLER` রোল ও পারমিশন নিজে থেকেই তৈরি হয়।

অ্যাডমিন ড্যাশবোর্ডের বাম মেনুতে **"ওয়েবসাইট"** অংশ:

| মেনু | কী করা যায় |
| --- | --- |
| হোমপেজ কন্টেন্ট | সাইটের নাম/লোগো/হেল্পলাইন, টেক্সট স্লাইডার, হিরো, ক্যাটাগরি (৬×২ গ্রিড), ভিডিও সেকশন (YouTube), কেন আমরা/কিভাবে কাজ করে, কাস্টমার রিভিউ (ছবি+মন্তব্য), নম্বর সেকশন (ফুটারের উপরে), প্যাকেজ পপআপ, চ্যাটবটের প্রশ্ন-উত্তর |
| প্যাকেজ রিকোয়েস্ট | "অ্যাকাউন্ট খুলুন" পপআপ থেকে কে কোন প্যাকেজ নিয়েছে, স্ট্যাটাস ও নোট |
| রিসেলার অ্যাকাউন্ট | রিসেলারের ইউজারনেম ও পাসওয়ার্ড তৈরি/পরিবর্তন/বন্ধ |
| প্রোডাক্ট আপলোড | রিসেলার লগিন করলে শুধু এই পেজটিই দেখতে পায় |
| প্রশ্নোত্তর (FAQ) | হোমপেজের "সাধারণ প্রশ্ন" সেকশন |

- সেভ করার পর ওয়েবসাইটে সর্বোচ্চ ৩০ সেকেন্ডের মধ্যে পরিবর্তন দেখা যায়।
- রিসেলার একই অ্যাডমিন ড্যাশবোর্ডে **ইউজারনেম + পাসওয়ার্ড** দিয়ে লগিন করবে।
- চ্যাটবট শুধু ড্যাশবোর্ডে লেখা প্রশ্ন-উত্তর ও কি-ওয়ার্ড মিলিয়ে উত্তর দেয়; না মিললে হেল্পলাইন দেখায়।
- পুরো পাবলিক ওয়েবসাইট বাংলায়, ফন্ট Hind Siliguri (`@fontsource/hind-siliguri`, সার্ভারে লোকালি লোড হয়)।
