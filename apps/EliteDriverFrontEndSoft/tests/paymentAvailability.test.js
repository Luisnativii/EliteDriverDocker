import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    PAYMENT_AVAILABILITY_STATUS,
    getDetailPaymentPresentation,
    canOfferReservationPaymentActions,
    fetchPaymentAvailability,
} from '../src/utils/paymentAvailability.js';

describe('getDetailPaymentPresentation', () => {
    it('shows loading state and disables CTA before availability is known', () => {
        const result = getDetailPaymentPresentation({
            availabilityStatus: PAYMENT_AVAILABILITY_STATUS.LOADING,
            isValidationValid: true,
            createdReservationId: null,
            isSubmitting: false,
            totalPrice: 120,
        });

        assert.equal(result.bannerTone, 'loading');
        assert.equal(result.ctaDisabled, true);
        assert.equal(result.actionMode, 'none');
        assert.doesNotMatch(result.ctaLabel, /pagar|wompi|confirmación inmediata/i);
    });

    it('fails closed in error state without promising payment', () => {
        const result = getDetailPaymentPresentation({
            availabilityStatus: PAYMENT_AVAILABILITY_STATUS.ERROR,
            availabilityError: 'Error de red',
            isValidationValid: true,
            createdReservationId: null,
            isSubmitting: false,
            totalPrice: 120,
        });

        assert.equal(result.bannerTone, 'error');
        assert.equal(result.ctaDisabled, true);
        assert.equal(result.actionMode, 'none');
        assert.doesNotMatch(result.ctaLabel, /pagar|wompi|confirmación inmediata/i);
    });

    it('labels action explicitly as retention when Wompi is disabled', () => {
        const result = getDetailPaymentPresentation({
            availabilityStatus: PAYMENT_AVAILABILITY_STATUS.DISABLED,
            availabilityReason: 'Los pagos con Wompi aún no están configurados en el servidor.',
            isValidationValid: true,
            createdReservationId: null,
            isSubmitting: false,
            totalPrice: 120,
        });

        assert.equal(result.bannerTone, 'disabled');
        assert.equal(result.actionMode, 'hold-only');
        assert.equal(result.stepLabel, 'Retención');
        assert.equal(result.ctaDisabled, false);
        assert.match(result.ctaLabel, /retención/i);
        assert.doesNotMatch(result.ctaLabel, /pagar|wompi|confirmación inmediata/i);
    });

    it('points to Mis reservas after creating a retention while disabled', () => {
        const result = getDetailPaymentPresentation({
            availabilityStatus: PAYMENT_AVAILABILITY_STATUS.DISABLED,
            isValidationValid: true,
            createdReservationId: 'res-123',
            isSubmitting: false,
            totalPrice: 120,
        });

        assert.equal(result.actionMode, 'view-reservations');
        assert.match(result.ctaLabel, /retención/i);
        assert.doesNotMatch(result.ctaLabel, /pagar|wompi/i);
    });

    it('offers Wompi payment CTA when enabled', () => {
        const result = getDetailPaymentPresentation({
            availabilityStatus: PAYMENT_AVAILABILITY_STATUS.ENABLED,
            isValidationValid: true,
            createdReservationId: null,
            isSubmitting: false,
            totalPrice: 150,
        });

        assert.equal(result.bannerTone, 'enabled');
        assert.equal(result.actionMode, 'pay');
        assert.equal(result.stepLabel, 'Pagando');
        assert.equal(result.ctaDisabled, false);
        assert.equal(result.ctaLabel, 'Pagar $150.00 con Wompi');
    });
});

describe('canOfferReservationPaymentActions', () => {
    it('hides Pagar and Verificar pago when payment is disabled, loading, or in error', () => {
        for (const availabilityStatus of [
            PAYMENT_AVAILABILITY_STATUS.DISABLED,
            PAYMENT_AVAILABILITY_STATUS.LOADING,
            PAYMENT_AVAILABILITY_STATUS.ERROR,
        ]) {
            assert.equal(
                canOfferReservationPaymentActions({
                    paymentStatus: 'PENDING',
                    expired: false,
                    availabilityStatus,
                }),
                false
            );
        }
    });

    it('offers payment actions only for non-expired PENDING reservations when enabled', () => {
        assert.equal(
            canOfferReservationPaymentActions({
                paymentStatus: 'PENDING',
                expired: false,
                availabilityStatus: PAYMENT_AVAILABILITY_STATUS.ENABLED,
            }),
            true
        );
        assert.equal(
            canOfferReservationPaymentActions({
                paymentStatus: 'PENDING',
                expired: true,
                availabilityStatus: PAYMENT_AVAILABILITY_STATUS.ENABLED,
            }),
            false
        );
        assert.equal(
            canOfferReservationPaymentActions({
                paymentStatus: 'PAID',
                expired: false,
                availabilityStatus: PAYMENT_AVAILABILITY_STATUS.ENABLED,
            }),
            false
        );
    });
});

describe('fetchPaymentAvailability', () => {
    it('parses availability response and fails closed on non-200', async () => {
        const disabled = await fetchPaymentAvailability('/api', async () => ({
            ok: true,
            json: async () => ({ available: false, provider: 'wompi', reason: 'Deshabilitado', extra: 'ignored' }),
        }));
        assert.deepEqual(disabled, { available: false, provider: 'wompi', reason: 'Deshabilitado' });

        const enabled = await fetchPaymentAvailability('/api', async () => ({
            ok: true,
            json: async () => ({ available: true, provider: 'wompi', reason: null }),
        }));
        assert.deepEqual(enabled, { available: true, provider: 'wompi', reason: null });

        await assert.rejects(
            () => fetchPaymentAvailability('/api', async () => ({
                ok: false,
                json: async () => ({ error: 'Service Unavailable' }),
            })),
            /Service Unavailable/
        );
    });
});
