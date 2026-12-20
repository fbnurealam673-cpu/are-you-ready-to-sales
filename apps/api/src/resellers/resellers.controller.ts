import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { DynamicPermissionsGuard } from "../auth/dynamic-permissions.guard";
import { RequirePermission } from "../auth/permissions.decorator";
import { ResellersService } from "./resellers.service";
import { CreateResellerDto, ResellerUploadProductDto, UpdateResellerDto } from "./resellers.dto";

/** Admin: create reseller logins (username + password) and manage them. */
@Controller("api/v1/admin/resellers")
@UseGuards(JwtAuthGuard, DynamicPermissionsGuard)
@RequirePermission("resellers:manage")
export class ResellersAdminController {
  constructor(private readonly resellers: ResellersService) {}

  @Get()
  list() {
    return this.resellers.list();
  }

  @Post()
  create(@Body() dto: CreateResellerDto) {
    return this.resellers.create(dto);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateResellerDto) {
    return this.resellers.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.resellers.remove(id);
  }
}

/** Reseller: may only upload products and see the products they uploaded. */
@Controller("api/v1/reseller")
@UseGuards(JwtAuthGuard, DynamicPermissionsGuard)
@RequirePermission("reseller:upload")
export class ResellerSelfController {
  constructor(private readonly resellers: ResellersService) {}

  @Get("categories")
  categories() {
    return this.resellers.listCategories();
  }

  @Get("products")
  myProducts(@Req() req: { user: { id: string } }) {
    return this.resellers.listMyProducts(req.user.id);
  }

  @Post("products")
  upload(@Req() req: { user: { id: string } }, @Body() dto: ResellerUploadProductDto) {
    return this.resellers.uploadProduct(req.user.id, dto);
  }
}
