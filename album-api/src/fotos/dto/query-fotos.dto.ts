import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class QueryFotosDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  albumId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minCalificacion?: number;

  @IsOptional()
  @IsString()
  busqueda?: string;

  @IsOptional()
  @IsIn(['id', 'titulo', 'calificacion', 'creadoEn'])
  orden?: 'id' | 'titulo' | 'calificacion' | 'creadoEn';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  direccion?: 'ASC' | 'DESC';
}