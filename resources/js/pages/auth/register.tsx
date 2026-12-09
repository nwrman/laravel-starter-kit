import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/button';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';

export default function Register() {
  return (
    <>
      <Head title="Crear cuenta" />

      {/* Literal path, not Wayfinder's `@/routes/register`: registration is gated by
          ALLOW_REGISTRATION, so when it's off Fortify never registers the route and
          Wayfinder generates no helper — a hard import would break the build. This page
          only renders when the route exists. Update if `fortify.prefix` is customised. */}
      <Form
        action="/register"
        method="post"
        resetOnSuccess={['password', 'password_confirmation']}
        className="flex flex-col gap-6"
      >
        {({ processing, errors }) => (
          <>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="name">Nombre completo</Label>
                <Input
                  id="name"
                  type="text"
                  name="name"
                  required
                  autoFocus
                  tabIndex={1}
                  autoComplete="name"
                  placeholder="Nombre completo"
                />
                <InputError message={errors.name} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  required
                  tabIndex={2}
                  autoComplete="email"
                  placeholder="nombre@ejemplo.com"
                />
                <InputError message={errors.email} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Contraseña</Label>
                <PasswordInput
                  id="password"
                  name="password"
                  required
                  tabIndex={3}
                  autoComplete="new-password"
                  placeholder="Contraseña"
                />
                <InputError message={errors.password} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password_confirmation">Confirmar contraseña</Label>
                <PasswordInput
                  id="password_confirmation"
                  name="password_confirmation"
                  required
                  tabIndex={4}
                  autoComplete="new-password"
                  placeholder="Confirmar contraseña"
                />
                <InputError message={errors.password_confirmation} />
              </div>

              <Button
                type="submit"
                className="mt-2 w-full"
                tabIndex={5}
                processing={processing}
                data-test="register-button"
              >
                Crear cuenta
              </Button>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              ¿Ya tienes una cuenta?{' '}
              <TextLink href={login()} instant={false} tabIndex={6}>
                Inicia sesión
              </TextLink>
            </div>
          </>
        )}
      </Form>
    </>
  );
}

Register.layout = [
  AuthLayout,
  {
    title: 'Crea tu cuenta',
    description: 'Ingresa tus datos para crear una cuenta nueva',
  },
];
