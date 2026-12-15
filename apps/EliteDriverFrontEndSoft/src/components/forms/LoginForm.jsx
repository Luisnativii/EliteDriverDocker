// components/forms/LoginForm.jsx
import React, { useEffect, useRef, useState } from 'react';
import { login } from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";
import { useLocation, useNavigate } from 'react-router-dom';

const AUTH_FIELD = 'w-full min-h-[44px] rounded-xl border bg-white/5 px-3 py-2.5 text-base text-white placeholder:text-white/50 backdrop-blur-sm transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 motion-reduce:transition-none';
const authFieldClass = (invalid) => `${AUTH_FIELD} ${invalid
  ? 'border-red-400/70 focus-visible:ring-red-300'
  : 'border-white/20 focus-visible:ring-white'
  }`;
const AUTH_SECONDARY_BUTTON = 'w-full min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-medium text-white backdrop-blur-sm transition-[color,background-color,border-color,box-shadow] duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Componente de formulario de inicio de sesión.
 * Permite al usuario ingresar sus credenciales para acceder al sistema.
 * 
 * @param {function} onRegisterClick - Función que se ejecuta cuando el usuario hace clic en "Crear nueva cuenta".
 */

const LoginForm = ({ onRegisterClick }) => {
  const { login: loginContext } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const passwordInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (error && !isLoading) passwordInputRef.current?.focus();
  }, [error, isLoading]);

   /**
   * Maneja el cambio de los campos del formulario (correo y contraseña).
   * Borra el mensaje de error cuando el usuario empieza a escribir.
   *
   * @param {Event} e - El evento del cambio en los campos del formulario.
   */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (error) setError('');
  };

  /**
   * Maneja el envío del formulario de inicio de sesión.
   * Realiza la autenticación en el servidor y actualiza el contexto si el login es exitoso.
   *
   * @param {Event} e - El evento de envío del formulario.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Paso 1: Autenticarse con el servidor usando el servicio authService
      const authData = await login(form);

      // Paso 2: Actualizar el contexto con los datos del usuario autenticado
      const contextResult = await loginContext(authData);

      if (contextResult.success) {
        const redirectTo = location.state?.redirectTo;
        const userRole = authData.user?.role?.toLowerCase();

        if (redirectTo) {
          navigate(redirectTo, { replace: true });
        } else if (userRole === 'admin') {
          navigate('/admin');
        } else {
          navigate('/customer');
        }
      } else {
        setError('Error al actualizar el contexto de usuario');
      }

    } catch (err) {
      setError(err.message || 'Credenciales inválidas');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-light text-white mb-2">Inicio de sesión</h2>
        <p className="text-white/70 text-sm">Ingresa tus credenciales</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" aria-busy={isLoading}>
        <div className="space-y-2">
          <label className="block text-white/90 text-sm font-medium" htmlFor="email">
            Correo electrónico
          </label>
          <input
            type="email"
            id="email"
            name="email"
            onChange={handleChange}
            value={form.email}
            aria-invalid={!!error}
            aria-describedby={error ? 'login-error' : undefined}
            className={authFieldClass(!!error)}
            placeholder="tu@email.com"
            autoComplete="email"
            inputMode="email"
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-white/90 text-sm font-medium" htmlFor="password">
            Contraseña
          </label>
          <input
            type="password"
            id="password"
            name="password"
            ref={passwordInputRef}
            onChange={handleChange}
            value={form.password}
            aria-invalid={!!error}
            aria-describedby={error ? 'login-error' : undefined}
            className={authFieldClass(!!error)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            disabled={isLoading}
          />
          <div className="min-h-5">
            {error && (
              <p id="login-error" role="alert" className="text-red-300 text-xs leading-5">
                {error}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full min-h-[44px] mb-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 font-medium text-white shadow-lg transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-950 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 ${isLoading
              ? ''
              : 'hover:from-red-700 hover:to-red-800'
            }`}
        >
          {isLoading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span
                className="h-4 w-4 animate-spin motion-reduce:animate-none rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              ></span>
              Iniciando sesión…
            </span>
          ) : (
            'Iniciar sesión'
          )}
        </button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-transparent text-white/60">o</span>
          </div>
        </div>

        <button
          onClick={onRegisterClick}
          type="button"
          disabled={isLoading}
          className={AUTH_SECONDARY_BUTTON}
        >
          Crear nueva cuenta
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
