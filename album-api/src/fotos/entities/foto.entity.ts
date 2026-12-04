import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Album } from '../../albumes/entities/album.entity.js';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { Etiqueta } from './etiqueta.entity.js';

@Entity('fotos')
export class Foto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  titulo: string;

  @Column({ nullable: true })
  descripcion: string;

  @Column({ type: 'float', default: 0 })
  calificacion: number;

  @Column()
  ruta: string;

  @ManyToOne(() => Album, (album) => album.fotos, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  album: Album | null;

  @ManyToOne(() => Usuario, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  autor: Usuario | null;

  @ManyToMany(() => Etiqueta, (etiqueta) => etiqueta.fotos, {
    cascade: ['insert'],
  })
  @JoinTable()
  etiquetas: Etiqueta[];

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;
}