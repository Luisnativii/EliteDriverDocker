import { isRentalDate, rentalToday } from './rentalDates.js';
export const RENTAL_SELECTION_KEY = 'eliteDriver.rentalDates';

export function normalizeRentalSelection(value, today = rentalToday()) {
    const startDate = isRentalDate(value?.startDate) && value.startDate >= today ? value.startDate : '';
    const endDate = startDate && isRentalDate(value?.endDate) && value.endDate > startDate ? value.endDate : '';
    return { startDate, endDate };
}

export function restoreRentalSelection(storage) {
    try { return normalizeRentalSelection(JSON.parse(storage.getItem(RENTAL_SELECTION_KEY))); }
    catch { return { startDate: '', endDate: '' }; }
}

/**
 * Evaluates a keyboard or calendar change on the shared rental date inputs,
 * preserving the user's draft value and field-level warning when invalid while
 * keeping the shared selection normalized.
 */
export function evaluateRentalDateInput({
    field,
    value,
    startDate = '',
    endDate = '',
    today = rentalToday(),
}) {
    if (field === 'start') {
        if (!value) {
            return {
                startDraft: '',
                endDraft: '',
                startError: '',
                endError: '',
                nextSelection: { startDate: '', endDate: '' },
            };
        }

        if (!isRentalDate(value) || value < today) {
            return {
                startDraft: value,
                endDraft: endDate,
                startError: 'La fecha de entrega debe ser hoy o posterior.',
                endError: '',
                nextSelection: { startDate: '', endDate: '' },
            };
        }

        const nextSelection = normalizeRentalSelection({ startDate: value, endDate }, today);
        return {
            startDraft: nextSelection.startDate,
            endDraft: nextSelection.endDate,
            startError: '',
            endError: '',
            nextSelection,
        };
    }

    const hasValidStart = isRentalDate(startDate) && startDate >= today;
    const minEnd = hasValidStart ? startDate : today;

    if (!value) {
        return {
            startDraft: startDate,
            endDraft: '',
            startError: '',
            endError: '',
            nextSelection: normalizeRentalSelection({ startDate, endDate: '' }, today),
        };
    }

    if (!isRentalDate(value) || value <= minEnd) {
        return {
            startDraft: startDate,
            endDraft: value,
            startError: '',
            endError: hasValidStart
                ? 'La devolución debe ser posterior a la entrega.'
                : 'Elige primero una fecha de entrega válida.',
            nextSelection: normalizeRentalSelection({ startDate, endDate: '' }, today),
        };
    }

    if (!hasValidStart) {
        return {
            startDraft: startDate,
            endDraft: value,
            startError: '',
            endError: 'Elige primero la fecha de entrega.',
            nextSelection: { startDate: '', endDate: '' },
        };
    }

    return {
        startDraft: startDate,
        endDraft: value,
        startError: '',
        endError: '',
        nextSelection: { startDate, endDate: value },
    };
}
