import { useCallback, useEffect, useState } from 'react';
import PaymentService from '../services/paymentService';
import { PAYMENT_AVAILABILITY_STATUS } from '../utils/paymentAvailability';

export function usePaymentAvailability() {
    const [state, setState] = useState({
        status: PAYMENT_AVAILABILITY_STATUS.LOADING,
        available: false,
        provider: 'wompi',
        reason: null,
        error: null,
    });
    const [reloadCount, setReloadCount] = useState(0);

    const retry = useCallback(() => {
        setReloadCount(c => c + 1);
    }, []);

    useEffect(() => {
        let active = true;
        setState(prev => ({
            ...prev,
            status: PAYMENT_AVAILABILITY_STATUS.LOADING,
            error: null,
        }));

        PaymentService.getAvailability()
            .then(data => {
                if (!active) return;
                setState({
                    status: data.available
                        ? PAYMENT_AVAILABILITY_STATUS.ENABLED
                        : PAYMENT_AVAILABILITY_STATUS.DISABLED,
                    available: Boolean(data.available),
                    provider: data.provider || 'wompi',
                    reason: data.reason || null,
                    error: null,
                });
            })
            .catch(err => {
                if (!active) return;
                setState({
                    status: PAYMENT_AVAILABILITY_STATUS.ERROR,
                    available: false,
                    provider: 'wompi',
                    reason: null,
                    error: err?.message || 'No se pudo consultar la disponibilidad de pago.',
                });
            });

        return () => {
            active = false;
        };
    }, [reloadCount]);

    return {
        ...state,
        retry,
    };
}
