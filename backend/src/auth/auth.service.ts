import { Injectable, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SupabaseService } from '../supabase/supabase.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private supabase: SupabaseService,
    private jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const { data, error } = await this.supabase.db
      .from('usuarios')
      .select('id, usuario, contrasena, nombre, es_admin, cargo_id, grupo_id, activo, rol, password_personal')
      .eq('usuario', dto.usuario)
      .single();

    if (error || !data) throw new UnauthorizedException('Credenciales inválidas');
    if (!data.activo) throw new UnauthorizedException('Usuario inactivo');

    const match = await bcrypt.compare(dto.contrasena, data.contrasena);
    if (!match) throw new UnauthorizedException('Credenciales inválidas');

    const payload = {
      sub: data.id,
      usuario: data.usuario,
      nombre: data.nombre,
      es_admin: data.es_admin,
      cargo_id: data.cargo_id,
      grupo_id: data.grupo_id,
      rol: data.rol,
    };

    return {
      access_token: this.jwt.sign(payload),
      requiere_cambio_password: !data.password_personal,
      usuario: {
        id: data.id,
        usuario: data.usuario,
        nombre: data.nombre,
        es_admin: data.es_admin,
        cargo_id: data.cargo_id,
        grupo_id: data.grupo_id,
        rol: data.rol,
        password_personal: !!data.password_personal,
      },
    };
  }

  /** Primer ingreso: reemplaza la contraseña general por una personal y libera el flag. */
  async cambiarPassword(usuarioId: number, nueva: string) {
    const hash = await bcrypt.hash(nueva, 10);
    const { error } = await this.supabase.db
      .from('usuarios')
      .update({ contrasena: hash, password_personal: true })
      .eq('id', usuarioId);
    if (error) throw new InternalServerErrorException(error.message);
    return { message: 'Contraseña personal creada' };
  }
}
