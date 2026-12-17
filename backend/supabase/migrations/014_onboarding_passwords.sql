-- 014: onboarding de contraseñas
-- Deja a TODAS las cuentas en modo "primer ingreso" (deberán crear su contraseña
-- personal al entrar). El admin queda exento y con la contraseña SypAdmin2026!
-- (hash bcrypt abajo). Requiere que 013_password_personal.sql esté aplicado.

-- Admin: exenta del cambio + contraseña fijada
UPDATE usuarios
SET password_personal = true,
    contrasena = '$2b$10$cz..HGjAapR9nD23svWtIO.h8e5/ZqIerJLvLa.Wu8Uje3trjOjz6'
WHERE usuario = 'admin';

-- Todos los demás: forzar creación de contraseña personal al próximo ingreso
UPDATE usuarios
SET password_personal = false
WHERE usuario <> 'admin';

-- 2026-12-16: contraseña general para onboarding de empleados = Empleado2026*
-- (cada cuenta la reemplaza por una personal al primer ingreso)
UPDATE usuarios
SET contrasena = '$2b$10$ncqmY7qCOIQFIqMFWpBboe9QtnNyaM6xwj3JSKTyThJUoloOn9GXa',
    password_personal = false
WHERE usuario <> 'admin';
