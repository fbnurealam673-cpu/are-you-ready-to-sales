import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, PackageRequestStatus } from "@repo/db";
import { normalizeHomepageContent, type HomepageContent } from "@repo/api-client/src/homepage";
import { PrismaService } from "../prisma/prisma.service";
import { clampPagination, paginationMeta } from "../common/pagination";

const SINGLETON = "singleton";
/** Upper bound for the stored JSON document (images are URLs, so this is generous). */
const MAX_CONTENT_BYTES = 512 * 1024;

@Injectable()
export class HomepageService {
  constructor(private readonly prisma: PrismaService) {}

  /** Stored content merged with the Bangla defaults (never throws when nothing is saved yet). */
  async getContent(): Promise<{ content: HomepageContent; updatedAt: Date | null }> {
    const row = await this.prisma.homepageContent.findUnique({ where: { id: SINGLETON } });
    return {
      content: normalizeHomepageContent(row?.content ?? {}),
      updatedAt: row?.updatedAt ?? null,
    };
  }

  async updateContent(raw: unknown) {
    const size = Buffer.byteLength(JSON.stringify(raw ?? {}), "utf8");
    if (size > MAX_CONTENT_BYTES) {
      throw new BadRequestException("কন্টেন্ট অনেক বড় হয়ে গেছে। কিছু অংশ কমিয়ে আবার সেভ করুন।");
    }
    // Type-check every field, drop unknown keys and unsafe links before storing.
    const content = normalizeHomepageContent(raw);
    const json = content as unknown as Prisma.InputJsonValue;
    const row = await this.prisma.homepageContent.upsert({
      where: { id: SINGLETON },
      create: { id: SINGLETON, content: json },
      update: { content: json },
    });
    return { content, updatedAt: row.updatedAt };
  }

  // ----- Packages picked in the sign-up popup -----

  async createPackageRequest(
    userId: string,
    dto: { packageKey: string; shopName?: string; shopSlug?: string },
  ) {
    const { content } = await this.getContent();
    const pkg = content.signup.packages.find((p) => p.key === dto.packageKey);
    if (!pkg) {
      throw new NotFoundException("প্যাকেজটি পাওয়া যায়নি");
    }

    // One open request per user: re-submitting updates the existing pending one.
    const existing = await this.prisma.packageRequest.findFirst({
      where: { userId, status: PackageRequestStatus.PENDING },
      orderBy: { createdAt: "desc" },
    });
    const data = {
      packageKey: pkg.key,
      packageName: pkg.name,
      price: new Prisma.Decimal(pkg.price),
      shopName: dto.shopName?.trim() || null,
      shopSlug: dto.shopSlug?.trim().toLowerCase() || null,
    };
    if (existing) {
      return this.prisma.packageRequest.update({ where: { id: existing.id }, data });
    }
    return this.prisma.packageRequest.create({ data: { ...data, userId } });
  }

  async listPackageRequests(query: { status?: string; page?: number; limit?: number }) {
    const { page, limit, skip } = clampPagination(query);
    const where: Prisma.PackageRequestWhereInput = {};
    if (query.status) {
      if (!Object.values(PackageRequestStatus).includes(query.status as PackageRequestStatus)) {
        throw new BadRequestException("অবৈধ স্ট্যাটাস");
      }
      where.status = query.status as PackageRequestStatus;
    }
    const [items, total] = await Promise.all([
      this.prisma.packageRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
      }),
      this.prisma.packageRequest.count({ where }),
    ]);
    return { items, ...paginationMeta(page, limit, total) };
  }

  async updatePackageRequest(id: string, dto: { status?: PackageRequestStatus; note?: string }) {
    const existing = await this.prisma.packageRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("রিকোয়েস্ট পাওয়া যায়নি");
    return this.prisma.packageRequest.update({
      where: { id },
      data: {
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.note !== undefined ? { note: dto.note } : {}),
      },
      include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
    });
  }
}
