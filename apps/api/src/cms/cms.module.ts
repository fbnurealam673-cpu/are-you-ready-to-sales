import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { CmsService } from "./cms.service";
import { BannersService } from "./banners.service";
import { HomepageService } from "./homepage.service";
import { CmsAdminController, CmsPublicController, PackageRequestsController } from "./cms.controller";

@Module({
  imports: [AuthModule],
  controllers: [CmsAdminController, CmsPublicController, PackageRequestsController],
  providers: [CmsService, BannersService, HomepageService],
})
export class CmsModule {}
