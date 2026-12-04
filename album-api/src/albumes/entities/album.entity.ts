import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Foto } from '../../fotos/entities/foto.entity.js';

@Entity('albumes')
export class Album {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  nombre: string;

  @Column({ nullable: true })
  descripcion: string;

  @OneToMany(() => Foto, (foto) => foto.album)
  fotos: Foto[];
}