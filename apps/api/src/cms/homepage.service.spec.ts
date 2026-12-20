import { describe, it, expect, vi } from "vitest";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  findChatbotAnswer,
  formatTaka,
  normalizeHomepageContent,
  packagePriceNote,
  packageSavingText,
  youtubeVideoId,
} from "@repo/api-client/src/homepage";
import { HomepageService } from "./homepage.service";

describe("Homepage content (Unit)", () => {
  describe("normalizeHomepageContent()", () => {
    it("returns the Bangla defaults for empty input", () => {
      const c = normalizeHomepageContent({});
      expect(c).toEqual(DEFAULT_HOMEPAGE_CONTENT);
      expect(c.categories.items).toHaveLength(12);
    });

    it("drops unsafe links/images and unknown keys", () => {
      const c = normalizeHomepageContent({
        general: { rulesUrl: "javascript:alert(1)", logoUrl: "data:image/png;base64,xx", evil: 1 },
        categories: { items: [{ name: "ক", image: "javascript:x", filter: "" }] },
        hacker: { x: 1 },
      });
      expect(c.general.rulesUrl).toBe("");
      expect(c.general.logoUrl).toBe("");
      expect(c.categories.items[0].image).toBe("");
      expect((c as any).hacker).toBeUndefined();
      expect((c.general as any).evil).toBeUndefined();
    });

    it("keeps an intentionally empty admin list and drops invalid videos", () => {
      const c = normalizeHomepageContent({
        slider: { items: [] },
        videoSection: { videos: [{ title: "ok", youtubeUrl: "https://youtu.be/aqz-KE-bpKQ" }, { title: "bad", youtubeUrl: "nope" }] },
      });
      expect(c.slider.items).toEqual([]);
      expect(c.videoSection.videos).toHaveLength(1);
    });

    it("never stores an empty package list and gives every package a key", () => {
      expect(normalizeHomepageContent({ signup: { packages: [] } }).signup.packages).toEqual(
        DEFAULT_HOMEPAGE_CONTENT.signup.packages,
      );
      const c = normalizeHomepageContent({ signup: { packages: [{ name: "X", price: "250", months: 1 }] } });
      expect(c.signup.packages[0]).toMatchObject({ key: "package-1", name: "X", price: 250, months: 1 });
    });
  });

  describe("helpers", () => {
    it("formats taka with Bangla digits", () => {
      expect(formatTaka(1690)).toBe("৳১,৬৯০");
      expect(formatTaka(0)).toBe("৳০");
    });

    it("computes per-month and saving text like the design", () => {
      const pkgs = DEFAULT_HOMEPAGE_CONTENT.signup.packages;
      const six = pkgs.find((p) => p.months === 6)!;
      const year = pkgs.find((p) => p.months === 12)!;
      expect(packagePriceNote(pkgs[0])).toBe("সবসময় ফ্রি");
      expect(packagePriceNote(six)).toBe("মাসে ৳২৮২");
      expect(packageSavingText(six, pkgs)).toContain("৳১,২৫০");
      expect(packageSavingText(year, pkgs)).toContain("৳৩,৮৯০");
    });

    it("parses YouTube links", () => {
      expect(youtubeVideoId("https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=3")).toBe("aqz-KE-bpKQ");
      expect(youtubeVideoId("https://youtu.be/aqz-KE-bpKQ")).toBe("aqz-KE-bpKQ");
      expect(youtubeVideoId("https://www.youtube.com/shorts/aqz-KE-bpKQ")).toBe("aqz-KE-bpKQ");
      expect(youtubeVideoId("https://example.com/video")).toBeNull();
    });

    it("chatbot answers from admin Q&A and returns null when nothing matches", () => {
      const items = DEFAULT_HOMEPAGE_CONTENT.chatbot.items;
      expect(findChatbotAnswer("ডেলিভারি কতদিনে হবে?", items)?.question).toBe("ডেলিভারি কত দিনে হয়?");
      expect(findChatbotAnswer("শুরু করতে কি টাকা লাগবে?", items)?.question).toBe("শুরু করতে কি টাকা লাগবে?");
      expect(findChatbotAnswer("বিকাশে লাভ তুলব কিভাবে", items)?.question).toBe("লাভের টাকা কিভাবে তুলব?");
      expect(findChatbotAnswer("আজকের আবহাওয়া কেমন", items)).toBeNull();
    });
  });

  describe("HomepageService", () => {
    const makePrisma = (stored?: unknown) => ({
      homepageContent: {
        findUnique: vi.fn().mockResolvedValue(stored === undefined ? null : { content: stored, updatedAt: new Date() }),
        upsert: vi.fn(async (args: any) => ({ content: args.update.content, updatedAt: new Date() })),
      },
      packageRequest: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn(async (args: any) => ({ id: "r1", ...args.data })),
        update: vi.fn(async (args: any) => ({ id: args.where.id, ...args.data })),
        findUnique: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(0),
      },
    });

    it("serves defaults when nothing is saved yet", async () => {
      const service = new HomepageService(makePrisma() as any);
      const res = await service.getContent();
      expect(res.content.general.siteName).toBe(DEFAULT_HOMEPAGE_CONTENT.general.siteName);
      expect(res.updatedAt).toBeNull();
    });

    it("sanitises before storing and rejects oversized documents", async () => {
      const prisma = makePrisma();
      const service = new HomepageService(prisma as any);
      await service.updateContent({ general: { siteName: "নতুন নাম", rulesUrl: "javascript:x" } });
      const stored = prisma.homepageContent.upsert.mock.calls[0][0].update.content;
      expect(stored.general.siteName).toBe("নতুন নাম");
      expect(stored.general.rulesUrl).toBe("");
      await expect(service.updateContent({ big: "x".repeat(600 * 1024) })).rejects.toBeInstanceOf(BadRequestException);
    });

    it("records a package request using the server-side price, not the client", async () => {
      const prisma = makePrisma();
      const service = new HomepageService(prisma as any);
      const res: any = await service.createPackageRequest("u1", { packageKey: "premium-6m", shopName: "দোকান", shopSlug: "Dokan" });
      expect(res.packageName).toBe("প্রিমিয়াম ৬ মাস");
      expect(Number(res.price)).toBe(1690);
      expect(res.shopSlug).toBe("dokan");
      await expect(service.createPackageRequest("u1", { packageKey: "nope" })).rejects.toBeInstanceOf(NotFoundException);
    });

    it("updates the open request instead of creating duplicates", async () => {
      const prisma = makePrisma();
      prisma.packageRequest.findFirst.mockResolvedValue({ id: "existing" });
      const service = new HomepageService(prisma as any);
      await service.createPackageRequest("u1", { packageKey: "starter" });
      expect(prisma.packageRequest.update).toHaveBeenCalledTimes(1);
      expect(prisma.packageRequest.create).not.toHaveBeenCalled();
    });
  });
});
