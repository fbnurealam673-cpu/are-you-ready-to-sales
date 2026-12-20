import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, UserRole } from "@repo/db";
import { randomBytes, randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { PasswordService } from "../auth/password.service";
import {
  CreateResellerDto,
  ResellerUploadProductDto,
  UpdateResellerDto,
} from "./resellers.dto";

const RESELLER_ROLE_NAME = "RESELLER";

const resellerSelect = {
  id: true,
  fullName: true,
  username: true,
  phone: true,
  isActive: true,
  createdAt: true,
  _count: { select: { uploadedProducts: true } },
} satisfies Prisma.UserSelect;

type ResellerRow = Prisma.UserGetPayload<{ select: typeof resellerSelect }>;

@Injectable()
export class ResellersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly passwordService: PasswordService,
  ) {}

  private present(row: ResellerRow) {
    const { _count, ...rest } = row;
    return { ...rest, uploadedCount: _count.uploadedProducts };
  }

  private async resellerRoleId() {
    const role = await this.prisma.role.findUnique({ where: { name: RESELLER_ROLE_NAME } });
    if (!role) {
      throw new BadRequestException(
        "RESELLER রোল এখনো তৈরি হয়নি। Roles & RBAC পেজে 'Sync presets' চাপুন, তারপর আবার চেষ্টা করুন।",
      );
    }
    return role.id;
  }

  private async ensureUsernameFree(username: string, exceptUserId?: string) {
    const existing = await this.prisma.user.findUnique({ where: { username } });
    if (existing && existing.id !== exceptUserId) {
      throw new ConflictException(`"${username}" ইউজারনেমটি আগে থেকেই আছে, অন্যটি দিন`);
    }
  }

  private async findResellerOrThrow(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, role: UserRole.RESELLER } });
    if (!user) throw new NotFoundException("রিসেলার পাওয়া যায়নি");
    return user;
  }

  private async revokeSessions(userId: string) {
    await this.redis.delByPrefix(`auth:refresh:${userId}:`);
    await this.redis.del(`user:permissions:${userId}`);
  }

  // ----- Admin: manage reseller logins -----

  async list() {
    const rows = await this.prisma.user.findMany({
      where: { role: UserRole.RESELLER },
      orderBy: { createdAt: "desc" },
      select: resellerSelect,
    });
    return rows.map((r) => this.present(r));
  }

  async create(dto: CreateResellerDto) {
    const username = dto.username.trim().toLowerCase();
    await this.ensureUsernameFree(username);
    const roleId = await this.resellerRoleId();
    const passwordHash = await this.passwordService.hash(dto.password);

    // Resellers sign in with their username; the email column is required and
    // unique, so an internal placeholder address is stored (never shown or mailed).
    const email = `reseller-${randomUUID()}@reseller.invalid`;

    const created = await this.prisma.user.create({
      data: {
        email,
        username,
        fullName: dto.fullName.trim(),
        phone: dto.phone?.trim() || null,
        passwordHash,
        role: UserRole.RESELLER,
        isActive: true,
        isVerified: true,
        roleAssignments: { create: [{ roleId }] },
      },
      select: resellerSelect,
    });
    return this.present(created);
  }

  async update(id: string, dto: UpdateResellerDto) {
    await this.findResellerOrThrow(id);
    const data: Prisma.UserUpdateInput = {};
    if (dto.fullName !== undefined) data.fullName = dto.fullName.trim();
    if (dto.phone !== undefined) data.phone = dto.phone.trim() || null;
    if (dto.username !== undefined) {
      const username = dto.username.trim().toLowerCase();
      await this.ensureUsernameFree(username, id);
      data.username = username;
    }
    if (dto.password !== undefined) {
      data.passwordHash = await this.passwordService.hash(dto.password);
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;

    const updated = await this.prisma.user.update({ where: { id }, data, select: resellerSelect });
    if (dto.password !== undefined || dto.isActive === false) {
      await this.revokeSessions(id);
    }
    return this.present(updated);
  }

  async remove(id: string) {
    await this.findResellerOrThrow(id);
    // Uploaded products stay in the catalog (uploaded_by_id is set to NULL).
    await this.prisma.user.delete({ where: { id } });
    await this.revokeSessions(id);
    return { id, deleted: true };
  }

  // ----- Reseller: upload products -----

  listCategories() {
    return this.prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, parentId: true },
    });
  }

  listMyProducts(userId: string) {
    return this.prisma.masterProduct.findMany({
      where: { uploadedById: userId },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        sku: true,
        title: true,
        basePrice: true,
        stockQuantity: true,
        masterImages: true,
        isActive: true,
        createdAt: true,
        category: { select: { id: true, name: true } },
      },
    });
  }

  private generateSku() {
    return `RS-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
  }

  async uploadProduct(userId: string, dto: ResellerUploadProductDto) {
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category) throw new NotFoundException("ক্যাটাগরি পাওয়া যায়নি");

    const sku = (dto.sku?.trim() || this.generateSku()).toUpperCase();
    if (await this.prisma.masterProduct.findUnique({ where: { sku } })) {
      throw new ConflictException(`"${sku}" SKU দিয়ে আগে থেকেই একটি প্রোডাক্ট আছে`);
    }

    return this.prisma.masterProduct.create({
      data: {
        sku,
        title: dto.title.trim(),
        categoryId: dto.categoryId,
        basePrice: new Prisma.Decimal(dto.basePrice),
        stockQuantity: dto.stockQuantity ?? 0,
        masterDescription: dto.masterDescription.trim(),
        masterImages: dto.masterImages,
        isActive: true,
        uploadedById: userId,
      },
      select: {
        id: true,
        sku: true,
        title: true,
        basePrice: true,
        stockQuantity: true,
        masterImages: true,
        isActive: true,
        createdAt: true,
        category: { select: { id: true, name: true } },
      },
    });
  }
}
