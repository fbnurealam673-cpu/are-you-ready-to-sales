import { describe, it, expect, vi } from "vitest";
import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { ResellersService } from "./resellers.service";
import { CreateResellerDto, ResellerUploadProductDto } from "./resellers.dto";

const makeDeps = () => {
  const prisma: any = {
    role: { findUnique: vi.fn().mockResolvedValue({ id: "role-reseller" }) },
    user: {
      findUnique: vi.fn().mockResolvedValue(null),
      findFirst: vi.fn().mockResolvedValue({ id: "u1", role: "RESELLER" }),
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn(async (args: any) => ({ id: "u1", ...args.data, createdAt: new Date(), _count: { uploadedProducts: 0 } })),
      update: vi.fn(async (args: any) => ({ id: args.where.id, ...args.data, _count: { uploadedProducts: 2 } })),
      delete: vi.fn().mockResolvedValue({}),
    },
    category: {
      findUnique: vi.fn().mockResolvedValue({ id: "c1" }),
      findMany: vi.fn().mockResolvedValue([]),
    },
    masterProduct: {
      findUnique: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn(async (args: any) => ({ id: "p1", ...args.data })),
    },
  };
  const redis: any = { del: vi.fn(), delByPrefix: vi.fn() };
  const password: any = { hash: vi.fn(async (p: string) => `hashed:${p}`) };
  return { prisma, redis, password, service: new ResellersService(prisma, redis, password) };
};

describe("ResellersService (Unit)", () => {
  it("creates a RESELLER login with username, hashed password and the RESELLER role", async () => {
    const { prisma, service } = makeDeps();
    const res = await service.create({ fullName: " রহিম ", username: "Rahim01", password: "Secret123" });
    const data = prisma.user.create.mock.calls[0][0].data;
    expect(data.username).toBe("rahim01");
    expect(data.role).toBe("RESELLER");
    expect(data.passwordHash).toBe("hashed:Secret123");
    expect(data.email).toMatch(/@reseller\.invalid$/);
    expect(data.roleAssignments.create[0].roleId).toBe("role-reseller");
    expect(res).toMatchObject({ username: "rahim01", uploadedCount: 0 });
    // The password hash is never selected back from the database.
    const select = prisma.user.create.mock.calls[0][0].select;
    expect(select.passwordHash).toBeUndefined();
    expect(select.email).toBeUndefined();
  });

  it("rejects a duplicate username", async () => {
    const { prisma, service } = makeDeps();
    prisma.user.findUnique.mockResolvedValue({ id: "other" });
    await expect(service.create({ fullName: "ক", username: "taken", password: "Secret123" })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it("explains when the RESELLER role has not been synced yet", async () => {
    const { prisma, service } = makeDeps();
    prisma.role.findUnique.mockResolvedValue(null);
    await expect(service.create({ fullName: "ক", username: "abc", password: "Secret123" })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it("revokes sessions when the password changes or the account is disabled", async () => {
    const { redis, service } = makeDeps();
    await service.update("u1", { password: "NewSecret1" });
    await service.update("u1", { isActive: false });
    expect(redis.delByPrefix).toHaveBeenCalledTimes(2);
    await service.update("u1", { fullName: "নতুন" });
    expect(redis.delByPrefix).toHaveBeenCalledTimes(2);
  });

  it("only manages RESELLER users", async () => {
    const { prisma, service } = makeDeps();
    prisma.user.findFirst.mockResolvedValue(null);
    await expect(service.update("admin-id", { isActive: false })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove("admin-id")).rejects.toBeInstanceOf(NotFoundException);
  });

  it("uploads a product tagged with the reseller and an auto SKU", async () => {
    const { prisma, service } = makeDeps();
    await service.uploadProduct("u1", {
      title: "প্রোডাক্ট",
      categoryId: "c1",
      basePrice: 450,
      masterDescription: "বিবরণ",
      masterImages: ["https://cdn.example.com/a.jpg"],
    });
    const data = prisma.masterProduct.create.mock.calls[0][0].data;
    expect(data.uploadedById).toBe("u1");
    expect(data.sku).toMatch(/^RS-/);
    expect(data.stockQuantity).toBe(0);
  });

  it("validates usernames and product payloads", async () => {
    const bad = plainToInstance(CreateResellerDto, { fullName: "ক", username: "A B", password: "short" });
    const errs = await validate(bad);
    expect(errs.map((e) => e.property).sort()).toEqual(["password", "username"]);

    const badProduct = plainToInstance(ResellerUploadProductDto, {
      title: "x",
      categoryId: "c1",
      basePrice: 0,
      masterDescription: "d",
      masterImages: ["javascript:alert(1)"],
    });
    const pErrs = await validate(badProduct);
    expect(pErrs.map((e) => e.property).sort()).toEqual(["basePrice", "masterImages"]);
  });
});
