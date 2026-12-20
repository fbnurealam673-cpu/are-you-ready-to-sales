import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

/** Lowercase letters, digits, dot, dash and underscore; 3–32 characters. */
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,30}[a-z0-9]$/;
const USERNAME_MESSAGE =
  "ইউজারনেম ৩-৩২ অক্ষরের হতে হবে — শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা, ডট (.), ড্যাশ (-) বা আন্ডারস্কোর (_)";

export class CreateResellerDto {
  @IsString()
  @IsNotEmpty({ message: "নাম দিন" })
  @MaxLength(120)
  fullName!: string;

  @IsString()
  @Matches(USERNAME_PATTERN, { message: USERNAME_MESSAGE })
  username!: string;

  @IsString()
  @MinLength(8, { message: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে" })
  @MaxLength(128)
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;
}

export class UpdateResellerDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "নাম দিন" })
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Matches(USERNAME_PATTERN, { message: USERNAME_MESSAGE })
  username?: string;

  @IsOptional()
  @IsString()
  @MinLength(8, { message: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে" })
  @MaxLength(128)
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ResellerUploadProductDto {
  @IsString()
  @IsNotEmpty({ message: "প্রোডাক্টের নাম দিন" })
  @MaxLength(200)
  title!: string;

  @IsString()
  @IsNotEmpty({ message: "ক্যাটাগরি বেছে নিন" })
  categoryId!: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive({ message: "দাম ০ এর বেশি হতে হবে" })
  basePrice!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0, { message: "স্টক ঋণাত্মক হতে পারবে না" })
  stockQuantity?: number;

  @IsString()
  @IsNotEmpty({ message: "প্রোডাক্টের বিবরণ দিন" })
  @MaxLength(5000)
  masterDescription!: string;

  @IsArray()
  @ArrayMaxSize(8, { message: "সর্বোচ্চ ৮টি ছবি দেওয়া যাবে" })
  @IsUrl({ require_protocol: true, protocols: ["http", "https"] }, { each: true, message: "ছবির লিংক সঠিক নয়" })
  masterImages!: string[];

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z0-9-]{3,40}$/, { message: "SKU তে শুধু ইংরেজি অক্ষর, সংখ্যা ও ড্যাশ (৩-৪০ অক্ষর)" })
  sku?: string;
}
