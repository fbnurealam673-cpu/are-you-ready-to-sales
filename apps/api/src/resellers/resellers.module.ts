import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ResellersService } from "./resellers.service";
import { ResellerSelfController, ResellersAdminController } from "./resellers.controller";

@Module({
  imports: [AuthModule],
  controllers: [ResellersAdminController, ResellerSelfController],
  providers: [ResellersService],
})
export class ResellersModule {}
