import React, { useState, useEffect, useRef } from 'react';
import { useDateContext } from '../../context/DateContext';
import ReservationService from '../../services/reservationService';
import PaymentService from '../../services/paymentService';
import { useReservation } from '../../hooks/useReservations';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { rentalToday } from '../../utils/rentalDates.js';
import RentalDateInput from '../forms/RentalDateInput.jsx';
import { usePaymentAvailability } from '../../hooks/usePaymentAvailability';
import { PAYMENT_AVAILABILITY_STATUS, getDetailPaymentPresentation } from '../../utils/paymentAvailability';

const availabilityStatuses = new Set(['OUT_OF_SERVICE', 'PENDING', 'PAID', 'PAID_TEST']);

function evaluateVehicleAvailability(data, vehicleId) {
    if (!Array.isArray(data)) {
        return { status: 'error', reason: 'La respuesta de disponibilidad no tiene un formato válido.' };
    }

    for (const item of data) {
        if (!item || typeof item.vehicleId !== 'string' || typeof item.status !== 'string') {
            return { status: 'error', reason: 'La respuesta de disponibilidad no tiene un formato válido.' };
        }
        if (!availabilityStatuses.has(item.status.toUpperCase())) {
            return { status: 'error', reason: 'La respuesta de disponibilidad contiene un estado inesperado.' };
        }
    }

    const matches = data.filter(item => item.vehicleId === String(vehicleId));
    if (matches.length === 0) {
        return { status: 'available', reason: '' };
    }

    const statuses = matches.map(item => item.status.toUpperCase());
    const reason = statuses.includes('OUT_OF_SERVICE')
        ? 'Este vehículo está fuera de servicio para el rango seleccionado.'
        : statuses.includes('PENDING')
            ? 'Otro cliente mantiene una retención PENDING para este rango de fechas.'
            : 'Este vehículo ya está reservado para las fechas seleccionadas.';
    return { status: 'unavailable', reason };
}

const FacturationDetail = ({ vehicle }) => {
    const { user } = useAuth();
    const { createReservation, isLoading } = useReservation();
    const { startDate: selectedStartDate, endDate: selectedEndDate, updateDates } = useDateContext();
    const [startDate, setStartDate] = useState(selectedStartDate);
    const [endDate, setEndDate] = useState(selectedEndDate);
    const [errors, setErrors] = useState([]);
    const [createdReservationId, setCreatedReservationId] = useState(null);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [vehicleAvailability, setVehicleAvailability] = useState({
        status: 'loading',
        reason: '',
    });
    const navigate = useNavigate();
    const paymentAvailability = usePaymentAvailability();

    const today = rentalToday();
    const startDateError = startDate && startDate < today ? 'La fecha de entrega debe ser hoy o posterior.' : '';
    const endDateError = startDate && endDate && endDate <= startDate
        ? 'La devolución debe ser posterior a la entrega.'
        : '';
    const errorRef = useRef(null);
    const selectionKey = JSON.stringify([String(vehicle?.id || ''), startDate, endDate]);
    const selectionKeyRef = useRef(selectionKey);
    const selectionRevisionRef = useRef(0);
    const availabilityRequestIdRef = useRef(0);
    if (selectionKeyRef.current !== selectionKey) {
        selectionKeyRef.current = selectionKey;
        selectionRevisionRef.current += 1;
    }
    const { days: totalDays, totalPrice } = ReservationService.calculateTotalPrice(startDate, endDate, vehicle?.pricePerDay ?? vehicle?.price);
    const validation = ReservationService.validateReservation({ vehicleId: vehicle?.id, startDate, endDate });
    const availabilityMatchesSelection = vehicleAvailability.vehicleId === String(vehicle?.id)
        && vehicleAvailability.startDate === startDate
        && vehicleAvailability.endDate === endDate;
    const currentVehicleAvailability = availabilityMatchesSelection
        ? vehicleAvailability
        : {
            status: validation.isValid ? 'loading' : 'invalid',
            reason: validation.isValid
                ? ''
                : 'Selecciona una entrega válida y una devolución posterior.',
        };
    const paymentPresentation = getDetailPaymentPresentation({
        availabilityStatus: paymentAvailability.status,
        availabilityReason: paymentAvailability.reason,
        availabilityError: paymentAvailability.error,
        isValidationValid: validation.isValid,
        createdReservationId,
        isSubmitting: isLoading || paymentLoading,
        totalPrice,
    });

    let presentation = paymentPresentation;
    if (!createdReservationId && currentVehicleAvailability.status === 'loading') {
        presentation = {
            ...paymentPresentation,
            bannerTone: 'loading',
            bannerTitle: 'Verificando disponibilidad del vehículo…',
            bannerMessage: 'Comprobando bloqueos y retenciones para las fechas seleccionadas.',
            ctaLabel: 'Verificando disponibilidad…',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
        };
    } else if (!createdReservationId && currentVehicleAvailability.status === 'invalid') {
        presentation = {
            ...paymentPresentation,
            bannerTone: 'disabled',
            bannerTitle: 'Rango de fechas inválido',
            bannerMessage: currentVehicleAvailability.reason,
            ctaLabel: 'Selecciona tus fechas',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
        };
    } else if (!createdReservationId && currentVehicleAvailability.status === 'error') {
        presentation = {
            ...paymentPresentation,
            bannerTone: 'error',
            bannerTitle: 'No se pudo verificar la disponibilidad',
            bannerMessage: currentVehicleAvailability.reason,
            ctaLabel: 'Disponibilidad no verificada',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
        };
    } else if (!createdReservationId && currentVehicleAvailability.status === 'unavailable') {
        presentation = {
            ...paymentPresentation,
            bannerTone: 'disabled',
            bannerTitle: 'Vehículo no disponible',
            bannerMessage: currentVehicleAvailability.reason,
            ctaLabel: 'Fechas no disponibles',
            ctaDisabled: true,
            canSubmit: false,
            actionMode: 'none',
        };
    }

    const finalStep = presentation.stepLabel;
    const step = paymentLoading || isLoading ? finalStep : validation.isValid ? 'Resumen' : 'Fechas';
    useEffect(() => {
        if (errors.length) {
            errorRef.current?.focus({ preventScroll: true });
            errorRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
    }, [errors]);

    useEffect(() => {
        setCreatedReservationId(null);
    }, [vehicle?.id]);

    useEffect(() => {
        let active = true;
        const selection = {
            vehicleId: String(vehicle?.id || ''),
            startDate,
            endDate,
        };
        const requestSelectionKey = JSON.stringify([selection.vehicleId, startDate, endDate]);
        const requestSelectionRevision = selectionRevisionRef.current;
        const requestId = ++availabilityRequestIdRef.current;
        const updateAvailability = result => {
            if (!active
                || selectionKeyRef.current !== requestSelectionKey
                || selectionRevisionRef.current !== requestSelectionRevision
                || availabilityRequestIdRef.current !== requestId) return;
            setVehicleAvailability({ ...selection, ...result });
        };

        if (!vehicle?.id) {
            updateAvailability({ status: 'invalid', reason: 'No se pudo obtener la información del vehículo.' });
            return () => { active = false; };
        }
        if (!validation.isValid) {
            updateAvailability({
                status: 'invalid',
                reason: 'Selecciona una entrega válida y una devolución posterior.',
            });
            return () => { active = false; };
        }

        updateAvailability({ status: 'loading', reason: '' });
        ReservationService.getAvailability(startDate, endDate)
            .then(data => {
                if (!active) return;
                updateAvailability(evaluateVehicleAvailability(data, vehicle.id));
            })
            .catch(error => {
                updateAvailability({
                    status: 'error',
                    reason: error?.message || 'No se pudo verificar la disponibilidad. Intenta nuevamente.',
                });
            });

        return () => { active = false; };
    }, [vehicle?.id, startDate, endDate, validation.isValid]);



    const handleStartDateChange = value => {
        setErrors([]);
        setCreatedReservationId(null);
        setStartDate(value);
        updateDates(value, endDate);
    };
    const handleEndDateChange = value => {
        setErrors([]);
        setCreatedReservationId(null);
        setEndDate(value);
        updateDates(startDate, value);
    };
    // Flujo: verifica disponibilidad de pago; si Wompi está activo crea + paga, si está desactivado solo crea retención explícita.
    const handleReservation = async () => {
        setErrors([]);
        if (presentation.actionMode === 'none') {
            return;
        }
        if (presentation.actionMode === 'view-reservations') {
            navigate('/customer/my-reservations');
            return;
        }
        if (!vehicle || !vehicle.id) {
            setErrors(['No se pudo obtener la información del vehículo. Intenta nuevamente.']);
            return;
        }
        if (!user?.id) {
            navigate('/login', { state: { redirectTo: `/customer/reservation-page/${vehicle.id}` } });
            return;
        }

        const reservationData = {
            vehicleId: vehicle.id,
            userId: user?.id,
            startDate,
            endDate
        };

        const validation = ReservationService.validateReservation(reservationData);
        if (!validation.isValid) {
            setErrors(validation.errors);
            toast.warn('Verifica los campos del formulario');
            return;
        }

        try {
            setPaymentLoading(true);

            let reservationId = createdReservationId;
            if (!reservationId) {
                if (!availabilityMatchesSelection || currentVehicleAvailability.status !== 'available') {
                    return;
                }

                // Revalidar antes de crear una retención nueva; una retención
                // propia ya creada conserva el flujo de reintento del pago.
                const requestSelectionRevision = selectionRevisionRef.current;
                const requestId = ++availabilityRequestIdRef.current;
                let liveAvailability;
                try {
                    liveAvailability = await ReservationService.getAvailability(startDate, endDate);
                } catch (error) {
                    if (selectionKeyRef.current !== selectionKey
                        || selectionRevisionRef.current !== requestSelectionRevision
                        || availabilityRequestIdRef.current !== requestId) return;
                    const liveError = error?.message || 'No se pudo verificar la disponibilidad. Intenta nuevamente.';
                    setVehicleAvailability({
                        vehicleId: String(vehicle.id),
                        startDate,
                        endDate,
                        status: 'error',
                        reason: liveError,
                    });
                    setErrors([liveError]);
                    toast.error(liveError);
                    return;
                }
                if (selectionKeyRef.current !== selectionKey
                    || selectionRevisionRef.current !== requestSelectionRevision
                    || availabilityRequestIdRef.current !== requestId) return;
                const liveResult = evaluateVehicleAvailability(liveAvailability, vehicle.id);
                setVehicleAvailability({
                    vehicleId: String(vehicle.id),
                    startDate,
                    endDate,
                    ...liveResult,
                });
                if (liveResult.status !== 'available') {
                    setErrors([liveResult.reason]);
                    toast.warn(liveResult.reason);
                    return;
                }

                const result = await createReservation(reservationData);
                if (!result.success) {
                    setErrors([result.error || 'Error al crear la reserva']);
                    return;
                }
                reservationId = result.data.id;
                setCreatedReservationId(reservationId);
            }

            if (presentation.actionMode === 'hold-only') {
                toast.info('Retención creada sin pago. Puedes revisarla en Mis reservas.');
                return;
            }

            const payment = await PaymentService.createLink(reservationId);
            toast.info('Abriendo pago seguro con Wompi…');
            PaymentService.openLink(payment);
        } catch (error) {
            const cleanMessage = error.message || 'No se pudo iniciar el pago.';
            setErrors([cleanMessage]);
            toast.error(cleanMessage);
        } finally {
            setPaymentLoading(false);
        }
    };



    if (!vehicle || !vehicle.id) return null;


    return (
        <div className="bg-[var(--ivory-100)] text-[var(--ink-900)] border border-[var(--line-light)] rounded-2xl shadow-sm p-4 sm:p-6">
            <div className="grid grid-cols-3 gap-2 mb-6" aria-label="Progreso de reserva">
                {['Fechas', 'Resumen', finalStep].map((s, i) => {
                    const order = ['Fechas', 'Resumen', finalStep];
                    const active = order.indexOf(step) >= i;
                    return (
                        <div key={s} aria-current={step === s ? "step" : undefined} className="flex min-w-0 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                            <span className={`min-h-7 min-w-7 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold ${active ? 'bg-[var(--graphite-800)] border-[var(--graphite-800)] text-white' : 'bg-[var(--ivory-50)] border-[var(--line-light)] text-[var(--ink-700)]'}`}>{i + 1}</span>
                            <span className={`text-xs sm:text-sm font-medium ${active ? 'text-[var(--ink-900)]' : 'text-[var(--ink-700)]'}`}>{s}</span>
                        </div>
                    );
                })}
            </div>
            <h3 className="text-xl font-bold text-[var(--ink-900)] mb-6">Detalles de la Reserva</h3>

            <div className="space-y-6">
                {/* Mostrar si las fechas vienen del contexto */}
                {(startDate || endDate) && (
                    <div className="bg-[var(--ivory-50)] border border-[var(--line-light)] rounded-md p-4">
                        <p className="text-[var(--ink-700)] text-sm">
                            📅 Fechas seleccionadas previamente han sido cargadas
                        </p>
                    </div>
                )}

                {/* Fecha de inicio */}
                <div>
                    <RentalDateInput
                        id="startDate"
                        label="Fecha de Inicio"
                        labelClassName="mb-2 block text-sm font-medium text-[var(--ink-700)]"
                        errorClassName="text-red-800"
                        value={startDate}
                        disabled={!!createdReservationId || paymentLoading || isLoading}
                        onChange={handleStartDateChange}
                        min={today}
                        invalid={Boolean(startDateError)}
                        describedBy={startDateError ? "startDate-error" : undefined}
                        inputClassName="w-full min-h-11 min-w-0 text-base px-2 py-2 bg-[var(--ivory-50)] text-[var(--ink-900)] border border-[var(--line-light)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--ink-900)] focus:border-[var(--ink-900)]"
                    />
                    {startDateError && <p id="startDate-error" className="mt-1 text-sm text-red-800">{startDateError}</p>}
                </div>

                {/* Fecha de fin */}
                <div>
                    <RentalDateInput
                        id="endDate"
                        label="Fecha de Fin"
                        labelClassName="mb-2 block text-sm font-medium text-[var(--ink-700)]"
                        errorClassName="text-red-800"
                        value={endDate}
                        disabled={!!createdReservationId || paymentLoading || isLoading}
                        onChange={handleEndDateChange}
                        min={startDate > today ? startDate : today}
                        invalid={Boolean(endDateError)}
                        describedBy={endDateError ? "endDate-error" : undefined}
                        inputClassName="w-full min-h-11 min-w-0 text-base px-2 py-2 bg-[var(--ivory-50)] text-[var(--ink-900)] border border-[var(--line-light)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--ink-900)] focus:border-[var(--ink-900)]"
                    />
                    {endDateError && <p id="endDate-error" className="mt-1 text-sm text-red-800">{endDateError}</p>}
                </div>

                <section aria-labelledby="reservation-quote-title" className="rounded-xl border border-[var(--line-light)] bg-[var(--ivory-50)] p-4">
                    <h4 id="reservation-quote-title" className="font-semibold text-[var(--ink-900)] mb-3">Cotización</h4>
                    <dl className="space-y-2 text-[15px]">
                        {totalDays > 0 && (
                            <>
                                <div className="flex flex-wrap justify-between gap-2">
                                    <dt className="text-[var(--ink-700)]">Días de alquiler</dt>
                                    <dd className="font-medium">{totalDays} día{totalDays > 1 ? 's' : ''}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2">
                                    <dt className="text-[var(--ink-700)]">Precio por día</dt>
                                    <dd className="font-medium">${Number(vehicle.pricePerDay ?? vehicle.price ?? 0).toFixed(2)} USD</dd>
                                </div>
                            </>
                        )}
                        <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--line-light)] pt-2">
                            <dt className="text-lg font-semibold text-[var(--ink-900)]">Total</dt>
                            <dd className="text-xl sm:text-2xl font-bold text-[var(--ink-900)] whitespace-nowrap">
                                {totalDays > 0 ? `$${Number(totalPrice).toFixed(2)} USD` : 'Completa las fechas'}
                            </dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2 text-sm">
                            <dt className="text-[var(--ink-700)]">IVA</dt>
                            <dd className="font-medium text-[var(--ink-700)]">Incluido en la tarifa</dd>
                        </div>
                    </dl>
                    <p className="text-xs text-[var(--ink-700)] mt-2">No se agrega IVA al pagar. Sin depósito en garantía. Mayores de 18 años con licencia vigente.</p>
                    <div
                        data-testid="payment-availability-banner"
                        role={presentation.bannerTone === 'error' ? 'alert' : 'status'}
                        className={`mt-4 rounded-xl border p-4 text-sm space-y-2 ${
                            presentation.bannerTone === 'enabled'
                                ? 'border-[var(--line-light)] bg-[var(--ivory-50)] text-[var(--ink-900)]'
                                : presentation.bannerTone === 'disabled'
                                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                                    : presentation.bannerTone === 'error'
                                        ? 'border-red-300 bg-red-50 text-red-900'
                                        : 'border-slate-300 bg-slate-50 text-slate-800'
                        }`}
                    >
                        <p className="font-semibold">{presentation.bannerTitle}</p>
                        <p>{presentation.bannerMessage}</p>
                        {currentVehicleAvailability.status === 'available' && (
                            <p className="font-medium">Vehículo disponible para las fechas seleccionadas.</p>
                        )}
                        {presentation.bannerTone === 'error' && (
                            <div className="flex flex-wrap gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={paymentAvailability.retry}
                                    className="min-h-10 px-3 py-1.5 rounded-lg bg-[var(--brand-red)] text-white font-medium hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-red)] focus-visible:ring-offset-2 cursor-pointer"
                                >
                                    Reintentar verificación
                                </button>
                                <Link
                                    to="/customer/vehicles"
                                    className="min-h-10 inline-flex items-center px-3 py-1.5 rounded-lg border border-red-300 text-red-900 font-medium hover:bg-red-100"
                                >
                                    Volver al catálogo
                                </Link>
                            </div>
                        )}
                        {presentation.bannerTone === 'disabled' && (
                            <div className="pt-1">
                                <Link
                                    to="/customer/vehicles"
                                    className="inline-flex items-center font-medium underline text-amber-950 hover:text-amber-800"
                                >
                                    Volver al catálogo de vehículos
                                </Link>
                            </div>
                        )}
                    </div>
                </section>

                {errors.length > 0 && <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 outline-none"><p className="font-semibold mb-2">Revisa tu reserva</p><ul className="list-disc pl-5">{errors.map((message, index) => <li key={index}>{message}</li>)}</ul></div>}
                {!validation.isValid && !createdReservationId && <p role="status" className="text-sm text-[var(--ink-700)]">Selecciona la entrega y una devolución posterior para continuar.</p>}
                {/* Botón de alquilar o crear retención explícita según disponibilidad */}
                <button
                    onClick={handleReservation}
                    disabled={presentation.ctaDisabled}
                    aria-busy={isLoading || paymentLoading || paymentAvailability.status === PAYMENT_AVAILABILITY_STATUS.LOADING}
                    className={`w-full min-h-12 cursor-pointer py-3.5 px-4 rounded-xl border font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--ivory-100)] disabled:bg-neutral-300 disabled:border-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors ${
                        presentation.actionMode === 'hold-only' || presentation.actionMode === 'view-reservations'
                            ? 'bg-[var(--brand-red)] border-[var(--brand-red)] text-white hover:bg-red-800 focus:ring-[var(--brand-red)]'
                            : 'bg-[var(--brand-red)] border-[var(--brand-red)] text-white hover:bg-red-800 focus:ring-[var(--brand-red)]'
                    }`}
                >
                    {presentation.ctaLabel}
                </button>
                {createdReservationId && (
                    <button onClick={() => navigate('/customer/my-reservations')} className="w-full min-h-11 underline text-[var(--ink-700)] text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-900)]">
                        {paymentAvailability.status === PAYMENT_AVAILABILITY_STATUS.DISABLED
                            ? 'Ya tienes retención creada. Ver mis reservas'
                            : 'Ya tienes reserva creada. Ver mis reservas'}
                    </button>
                )}

                <div className="text-sm text-[var(--ink-700)] mt-4 space-y-1">
                    {paymentAvailability.status === PAYMENT_AVAILABILITY_STATUS.ENABLED && (
                        <>
                            <p>• Tu reserva se confirma cuando Wompi aprueba el pago.</p>
                            <p>• Si algo falla, retoma el pago desde Mis reservas sin crear otra.</p>
                        </>
                    )}
                    {paymentAvailability.status === PAYMENT_AVAILABILITY_STATUS.DISABLED && (
                        <>
                            <p>• Si continúas, solo se creará una retención temporal sin pago.</p>
                            <p>• Puedes consultar o cancelar la retención desde Mis reservas.</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FacturationDetail;
