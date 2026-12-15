// components/forms/RegisterForm.jsx
import React, { useState } from 'react';
import { useRegister } from '../../hooks/useRegister';
import { useAuth } from '../../hooks/useAuth';
import { PASSWORD_HINT } from '../../utils/registerValidation';
import { useNavigate, useLocation } from 'react-router-dom';

const AUTH_FIELD = 'w-full min-h-[44px] rounded-xl border bg-white/5 px-3 py-2.5 text-base text-white placeholder:text-white/50 backdrop-blur-sm transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 motion-reduce:transition-none';
const authFieldClass = (invalid) => `${AUTH_FIELD} ${invalid
  ? 'border-red-400/70 focus-visible:ring-red-300'
  : 'border-white/20 focus-visible:ring-white'
  }`;
const FIELD_MESSAGE = 'text-red-300 text-xs leading-5';
const MESSAGE_SLOT = 'min-h-5';
const AUTH_SECONDARY_BUTTON = 'w-full min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-medium text-white backdrop-blur-sm transition-[color,background-color,border-color,box-shadow] duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Componente del formulario de registro de usuario.
 * Permite al usuario crear una nueva cuenta proporcionando su información personal y credenciales.
 *
 * @param {function} onLoginClick - Función que se ejecuta cuando el usuario hace clic en "Ya tengo una cuenta" para redirigir al login.
 */

const RegisterForm = ({ onLoginClick }) => {
  const {
    formData,
    errors,
    isLoading,
    handleChange,
    handleSubmit
  } = useRegister();

  const { login: loginContext } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  //fecha maxima
  const today = new Date();
  today.setDate(today.getDate() - 1); // Restar 1 día para que hoy no sea válido
  const maxBirthDate = today.toISOString().split('T')[0];

  //fehca minima
   const minBirthDate = '1900-01-01';


  /**
   * Función para manejar el éxito del registro.
   * Muestra un mensaje de éxito por unos segundos y luego redirige al login.
   *
   * @param {Object} response - Respuesta del servicio de registro.
   */

  const handleRegistrationSuccess = async (response) => {
    setRegistrationSuccess(true);

    // El backend ya devolvió token y perfil: se registra la sesión en el
    // contexto y se entra directo. Antes se redirigía al login para escribir
    // la contraseña otra vez.
    if (response?.user) {
      const result = await loginContext(response);
      if (result.success) {
        const fallback = response.user.role?.toLowerCase() === 'admin' ? '/admin' : '/customer';
        navigate(location.state?.redirectTo || fallback, { replace: true });
        return;
      }
    }

    // Sin token (respuesta inesperada): cae al login como antes.
    setTimeout(() => {
      setRegistrationSuccess(false);
      if (onLoginClick) {
        onLoginClick();
      }
    }, 3000);
  };

  /**
   * Función que maneja el envío del formulario de registro.
   * Llama al hook de `handleSubmit` para ejecutar la lógica de validación y registro.
   *
   * @param {Event} e - Evento de envío del formulario.
   */

  const onSubmit = (e) => {
    handleSubmit(e, handleRegistrationSuccess);
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-light text-white mb-2">Crear cuenta</h2>
        <p className="text-white/70 text-sm">Completa la información para registrarte</p>
      </div>

      {/* Mensaje de éxito */}
      {registrationSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg"
        >
          <p className="text-green-300 text-center font-medium">
            ¡Registro exitoso! Ingresando…
          </p>
        </div>
      )}

      {/* Error general */}
      {errors.submit && (
        <div
          role="alert"
          className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg"
        >
          <p className="text-red-300 text-center">{errors.submit}</p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6" aria-busy={isLoading}>
        {/* Nombre y Apellido */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="firstName">
              Nombre *
            </label>
            <input
              type="text"
              name="firstName"
              id="firstName"
              aria-invalid={!!errors.firstName}
              aria-describedby={errors.firstName ? "firstName-error" : undefined}
              value={formData.firstName}
              onChange={handleChange}
              className={authFieldClass(!!errors.firstName)}
              placeholder="Tu nombre"
              autoComplete="given-name"
              required
              disabled={isLoading}
            />
            <div className={MESSAGE_SLOT} aria-live="polite">
              {errors.firstName && (
                <p id="firstName-error" className={FIELD_MESSAGE}>{errors.firstName}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="lastName">
              Apellido *
            </label>
            <input
              type="text"
              name="lastName"
              id="lastName"
              aria-invalid={!!errors.lastName}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              value={formData.lastName}
              onChange={handleChange}
              className={authFieldClass(!!errors.lastName)}
              placeholder="Tu apellido"
              autoComplete="family-name"
              required
              disabled={isLoading}
            />
            <div className={MESSAGE_SLOT} aria-live="polite">
              {errors.lastName && (
                <p id="lastName-error" className={FIELD_MESSAGE}>{errors.lastName}</p>
              )}
            </div>
          </div>
        </div>

        {/* Fecha de nacimiento */}
        <div className="space-y-2">
          <label className="block text-white/90 text-sm font-medium" htmlFor="birthDate">
            Fecha de nacimiento *
          </label>
          <input
            type="date"
            name="birthDate"
            id="birthDate"
            aria-invalid={!!errors.birthDate}
            aria-describedby={errors.birthDate ? "birthDate-error" : undefined}
            value={formData.birthDate}
            max={maxBirthDate}
            min={minBirthDate}
            onChange={handleChange}
            className={authFieldClass(!!errors.birthDate)}
            autoComplete="bday"
            required
            disabled={isLoading}
          />
          <div className={MESSAGE_SLOT} aria-live="polite">
            {errors.birthDate && (
              <p id="birthDate-error" className={FIELD_MESSAGE}>{errors.birthDate}</p>
            )}
          </div>
        </div>

        {/* DUI y Teléfono */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="dui">
              DUI *
            </label>
            <input
              type="text"
              name="dui"
              id="dui"
              aria-invalid={!!errors.dui}
              aria-describedby={errors.dui ? "dui-error" : undefined}
              value={formData.dui}
              onChange={handleChange}
              className={authFieldClass(!!errors.dui)}
              placeholder="123456789 (sin guión)"
              maxLength="9"
              inputMode="numeric"
              autoComplete="off"
              required
              disabled={isLoading}
            />
            <div className={MESSAGE_SLOT} aria-live="polite">
              {errors.dui && (
                <p id="dui-error" className={FIELD_MESSAGE}>{errors.dui}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="phoneNumber">
              Número de teléfono *
            </label>
            <input
              type="tel"
              name="phoneNumber"
              id="phoneNumber"
              aria-invalid={!!errors.phoneNumber}
              aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
              value={formData.phoneNumber}
              onChange={handleChange}
              className={authFieldClass(!!errors.phoneNumber)}
              placeholder="12345678 (sin guión)"
              maxLength="8"
              inputMode="numeric"
              autoComplete="tel"
              required
              disabled={isLoading}
            />
            <div className={MESSAGE_SLOT} aria-live="polite">
              {errors.phoneNumber && (
                <p id="phoneNumber-error" className={FIELD_MESSAGE}>{errors.phoneNumber}</p>
              )}
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label className="block text-white/90 text-sm font-medium" htmlFor="email">
            Correo electrónico *
          </label>
          <input
            type="email"
            name="email"
            id="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            value={formData.email}
            onChange={handleChange}
            className={authFieldClass(!!errors.email)}
            placeholder="tu@email.com"
            autoComplete="email"
            inputMode="email"
            required
            disabled={isLoading}
          />
          <div className={MESSAGE_SLOT} aria-live="polite">
            {errors.email && (
              <p id="email-error" className={FIELD_MESSAGE}>{errors.email}</p>
            )}
          </div>
        </div>

        {/* Contraseñas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="password">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              id="password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : "password-hint"}
              value={formData.password}
              onChange={handleChange}
              className={authFieldClass(!!errors.password)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
              disabled={isLoading}
            />
            <div className="min-h-10" aria-live="polite">
              {errors.password ? (
                <p id="password-error" className={FIELD_MESSAGE}>{errors.password}</p>
              ) : (
                <p id="password-hint" className="text-white/60 text-xs leading-5">{PASSWORD_HINT}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-white/90 text-sm font-medium" htmlFor="confirmPassword">
              Confirmar contraseña
            </label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
              value={formData.confirmPassword}
              onChange={handleChange}
              className={authFieldClass(!!errors.confirmPassword)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
              disabled={isLoading}
            />
            <div className={MESSAGE_SLOT} aria-live="polite">
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className={FIELD_MESSAGE}>{errors.confirmPassword}</p>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || registrationSuccess}
          className="w-full min-h-[44px] rounded-lg bg-gradient-to-r from-red-600 to-red-700 px-6 py-3 font-semibold text-white shadow-lg transition-[color,background-color,border-color,box-shadow] duration-150 hover:from-red-700 hover:to-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-950 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span
                className="h-4 w-4 animate-spin motion-reduce:animate-none rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              ></span>
              Registrando…
            </span>
          ) : (
            'Crear cuenta'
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
          onClick={onLoginClick}
          type="button"
          disabled={isLoading}
          className={AUTH_SECONDARY_BUTTON}
        >
          Ya tengo una cuenta
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;
