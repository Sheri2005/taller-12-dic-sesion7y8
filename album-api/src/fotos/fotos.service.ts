import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayloadUsuario } from '../auth/usuario-actual.decorator.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { Etiqueta } from './entities/etiqueta.entity.js';
import { Foto } from './entities/foto.entity.js';

@Injectable()
export class FotosService {
  constructor(
    @InjectRepository(Foto)
    private readonly fotosRepo: Repository<Foto>,
    @InjectRepository(Etiqueta)
    private readonly etiquetasRepo: Repository<Etiqueta>,
  ) {}

  async findAll(filtro: QueryFotosDto) {
    const page = filtro.page ?? 1;
    const limit = filtro.limit ?? 10;

    const qb = this.fotosRepo
      .createQueryBuilder('foto')
      .leftJoinAndSelect('foto.album', 'album')
      .leftJoinAndSelect('foto.etiquetas', 'etiqueta')
      .leftJoinAndSelect('foto.autor', 'autor');

    if (filtro.albumId) {
      qb.andWhere('album.id = :albumId', { albumId: filtro.albumId });
    }
    if (filtro.minCalificacion !== undefined) {
      qb.andWhere('foto.calificacion >= :min', { min: filtro.minCalificacion });
    }
    if (filtro.busqueda) {
      qb.andWhere('foto.titulo ILIKE :q', { q: `%${filtro.busqueda}%` });
    }

    const columna = filtro.orden ?? 'id';
    const direccion = filtro.direccion ?? 'ASC';
    qb.orderBy(`foto.${columna}`, direccion)
      .skip((page - 1) * limit)
      .take(limit);

    const [datos, total] = await qb.getManyAndCount();
    return {
      datos,
      meta: {
        total,
        page,
        limit,
        totalPaginas: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Foto> {
    const foto = await this.fotosRepo.findOne({
      where: { id },
      relations: { album: true, etiquetas: true, autor: true },
    });
    if (!foto) throw new NotFoundException(`Foto ${id} no encontrada`);
    return foto;
  }

  async create(dto: CreateFotoDto, usuario: PayloadUsuario): Promise<Foto> {
    const { albumId, etiquetas, ...datos } = dto;
    const foto = this.fotosRepo.create({
      ...datos,
      album: albumId ? ({ id: albumId } as any) : null,
      autor: { id: usuario.sub } as any,
      etiquetas: await this.resolverEtiquetas(etiquetas),
    });
    const guardada = await this.fotosRepo.save(foto);
    return this.findOne(guardada.id);
  }

  async update(
    id: number,
    dto: UpdateFotoDto,
    usuario: PayloadUsuario,
  ): Promise<Foto> {
    const foto = await this.findOne(id);

    const esAutor = foto.autor?.id === usuario.sub;
    const esAdmin = usuario.rol === Rol.ADMIN;

    if (!esAutor && !esAdmin) {
      throw new ForbiddenException(
        'Solo el autor o un administrador puede editar esta foto',
      );
    }

    const { albumId, etiquetas, ...datos } = dto;
    Object.assign(foto, datos);
    if (albumId !== undefined) {
      foto.album = albumId ? ({ id: albumId } as any) : null;
    }
    if (etiquetas !== undefined) {
      foto.etiquetas = await this.resolverEtiquetas(etiquetas);
    }

    await this.fotosRepo.save(foto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotosRepo.remove(foto);
  }

  private async resolverEtiquetas(nombres?: string[]): Promise<Etiqueta[]> {
    if (!nombres?.length) return [];
    const limpias = [...new Set(nombres.map((n) => n.trim().toLowerCase()))];
    const existentes = await this.etiquetasRepo.findBy(
      limpias.map((texto) => ({ texto })),
    );
    const yaEstan = new Set(existentes.map((e) => e.texto));
    const nuevas = limpias
      .filter((t) => !yaEstan.has(t))
      .map((texto) => this.etiquetasRepo.create({ texto }));
    return [...existentes, ...nuevas];
  }
}