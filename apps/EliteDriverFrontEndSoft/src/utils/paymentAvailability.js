export const PAYMENT_AVAILABILITY_STATUS = {
    LOADING: 'loading',
    ENABLED: 'enabled',
    DISABLED: 'disabled',
    ERROR: 'error',
};

/**
 * Derives the detail CTA and status banner state from payment availability,
 * date validation, and reservation creation state.
 */
export function getDetailPaymentPresentation({
    availabilityStatus,
    availabilityReason,
    availabilityError,
    isValidationValid,
    createdReservationId,
    isSubmitting,
    totalPrice,
}) {
    const formattedTotal = Number(totalPrice || 0).toFixed(2);

    if (availabilityStatus === PAYMENT_AVAILABILITY_STATUS.LOADING) {
        return {
            bannerTone: 'loading',
            bannerTitle: 'Verificando disponibilidad de pago…',
            bannerMessage: 'Estamos comprobando si el pago en línea con Wompi está habilitado antes de crear tu reserva.',
            ctaLabel: isSubmitting ? 'Procesando…' : 'Verificando disponibilidad de pago…',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
            stepLabel: 'Pagando',
        };
    }

    if (availabilityStatus === PAYMENT_AVAILABILITY_STATUS.ERROR) {
        return {
            bannerTone: 'error',
            bannerTitle: 'No se pudo verificar el estado del pago',
            bannerMessage: availabilityError || 'No fue posible comprobar si el pago en línea está disponible. Intenta nuevamente.',
            ctaLabel: 'Pago en línea no verificado',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
            stepLabel: 'Pagando',
        };
    }

    if (availabilityStatus === PAYMENT_AVAILABILITY_STATUS.DISABLED) {
        const ctaLabel = isSubmitting
            ? 'Creando retención sin pago…'
            : createdReservationId
                ? 'Ver retención en Mis reservas'
                : !isValidationValid
                    ? 'Selecciona tus fechas'
                    : 'Crear retención sin pago';

        return {
            bannerTone: 'disabled',
            bannerTitle: 'Pago en línea no disponible',
            bannerMessage: availabilityReason || 'Los pagos con Wompi están desactivados en este servidor. No se realizará ningún cobro en línea.',
            ctaLabel,
            ctaDisabled: isSubmitting || (!createdReservationId && !isValidationValid),
            canSubmit: Boolean(createdReservationId || isValidationValid),
            actionMode: createdReservationId ? 'view-reservations' : 'hold-only',
            stepLabel: 'Retención',
        };
    }

    const ctaLabel = isSubmitting
        ? 'Abriendo pago seguro…'
        : createdReservationId
            ? 'Retomar pago con Wompi'
            : !isValidationValid
                ? 'Selecciona tus fechas'
                : `Pagar $${formattedTotal} con Wompi`;

    return {
        bannerTone: 'enabled',
        bannerTitle: 'Pago en línea disponible con Wompi',
        bannerMessage: 'Podrás completar el pago en línea justo después de confirmar tus fechas.',
        ctaLabel,
        ctaDisabled: !isValidationValid || isSubmitting,
        canSubmit: Boolean(isValidationValid),
        actionMode: 'pay',
        stepLabel: 'Pagando',
    };
}

export async function fetchPaymentAvailability(apiBaseUrl = '/api', fetchImpl = globalThis.fetch) {
    const response = await fetchImpl(`${apiBaseUrl}/payments/availability`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || data.message || 'No se pudo consultar la disponibilidad de pago.');
    }
    return {
        available: Boolean(data.available),
        provider: data.provider || 'wompi',
        reason: data.reason || null,
    };
}

/**
 * Determines whether payment actions ("Pagar con Wompi" / "Verificar pago")
 * should be offered in Mis reservas.
 */
export function canOfferReservationPaymentActions({ paymentStatus, expired, availabilityStatus }) {
    return paymentStatus === 'PENDING'
        && !expired
        && availabilityStatus === PAYMENT_AVAILABILITY_STATUS.ENABLED;
}
