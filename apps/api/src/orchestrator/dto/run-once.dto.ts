import { IsOptional, IsObject } from 'class-validator';

export class RunOnceDto {
  @IsOptional()
  @IsObject()
  params?: Record<string, unknown>;
}
