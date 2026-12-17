import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /** Crear contraseña personal (requiere sesión iniciada). */
  @Post('cambiar-password')
  @HttpCode(HttpStatus.OK)
  cambiarPassword(@Body() dto: CambiarPasswordDto, @CurrentUser() usuario: { sub: number }) {
    return this.authService.cambiarPassword(usuario.sub, dto.nueva);
  }
}
