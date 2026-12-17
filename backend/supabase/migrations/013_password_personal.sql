-- 013: contraseña personal obligatoria en primer ingreso
-- Las cuentas existentes conservan su contraseña actual (password_personal = true).
-- Para onboarding: poner password_personal = false a la cuenta y entregarle al
-- empleado la contraseña general; al entrar, la app lo fuerza a crear la suya.
ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS password_personal BOOLEAN NOT NULL DEFAULT true;
