import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export interface PayloadUsuario {
  sub: number;
  email: string;
  rol: Rol;
}

export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): PayloadUsuario => {
    const request = ctx.switchToHttp().getRequest();
    return request.usuario;
  },
);