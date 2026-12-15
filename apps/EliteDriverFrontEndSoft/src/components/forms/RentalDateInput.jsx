import { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { isRentalDate } from '../../utils/rentalDates.js';

const EMPTY_SEGMENTS = { year: '', month: '', day: '' };

function segmentsFromDate(value) {
    if (!isRentalDate(value)) return EMPTY_SEGMENTS;
    const [year, month, day] = value.split('-');
    return { year, month, day };
}

export default function RentalDateInput({
    id,
    label,
    value,
    min,
    disabled = false,
    invalid = false,
    describedBy,
    inputClassName,
    labelClassName = 'sr-only',
    errorClassName = 'text-amber-200',
    onChange,
}) {
    const nativeInputRef = useRef(null);
    const lastEmittedValue = useRef(value || '');
    const [segments, setSegments] = useState(() => segmentsFromDate(value));
    const [segmentError, setSegmentError] = useState('');

    useEffect(() => {
        const nextValue = value || '';
        if (nextValue === lastEmittedValue.current) return;
        lastEmittedValue.current = nextValue;
        setSegments(segmentsFromDate(nextValue));
        setSegmentError('');
    }, [value]);

    const updateSegment = (part, nextPart) => {
        const nextSegments = { ...segments, [part]: nextPart };
        setSegments(nextSegments);
        const complete = Object.values(nextSegments).every(Boolean);
        const nextValue = complete
            ? `${nextSegments.year.padStart(4, '0')}-${nextSegments.month.padStart(2, '0')}-${nextSegments.day.padStart(2, '0')}`
            : '';

        if (!complete) {
            setSegmentError('');
            lastEmittedValue.current = '';
            onChange('');
            return;
        }

        if (!isRentalDate(nextValue)) {
            setSegmentError('Ingresa una fecha válida.');
            lastEmittedValue.current = '';
            onChange('');
            return;
        }

        setSegmentError('');
        lastEmittedValue.current = nextValue;
        onChange(nextValue);
    };

    const openNativePicker = () => {
        const input = nativeInputRef.current;
        if (typeof input?.showPicker === 'function') input.showPicker();
        else input?.click();
    };

    const errorId = `${id}-segment-error`;
    const describedByIds = [describedBy, segmentError && errorId].filter(Boolean).join(' ') || undefined;
    const fields = [
        { part: 'year', label: 'Año', min: 1, max: 9999, className: 'min-w-0' },
        { part: 'month', label: 'Mes', min: 1, max: 12, className: 'min-w-0' },
        { part: 'day', label: 'Día', min: 1, max: 31, className: 'min-w-0' },
    ];

    return (
        <div>
            <div role="group" aria-labelledby={`${id}-label`} aria-describedby={describedByIds} aria-invalid={invalid || Boolean(segmentError)}>
                <span id={`${id}-label`} className={labelClassName}>{label} (Año, mes, día)</span>
                <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] items-end gap-2">
                    {fields.map(({ part, label: partLabel, min: minValue, max, className }) => {
                        const fieldId = `${id}-${part}`;
                        return (
                            <div key={part} className={className}>
                                <label htmlFor={fieldId} className="mb-1 block text-xs opacity-80">{partLabel}</label>
                                <input
                                    id={fieldId}
                                    type="number"
                                    inputMode="numeric"
                                    min={minValue}
                                    max={max}
                                    step={1}
                                    value={segments[part] && part !== 'year' ? segments[part].padStart(2, '0') : segments[part]}
                                    disabled={disabled}
                                    aria-label={`${label}, ${partLabel.toLowerCase()}`}
                                    aria-invalid={invalid || Boolean(segmentError)}
                                    aria-describedby={describedByIds}
                                    onChange={event => updateSegment(part, event.target.value)}
                                    className={inputClassName}
                                />
                            </div>
                        );
                    })}
                    <div className="relative">
                        <span className="mb-1 block text-xs opacity-80" aria-hidden="true">&nbsp;</span>
                        <button
                            type="button"
                            onClick={openNativePicker}
                            disabled={disabled}
                            aria-label={`Elegir ${label.toLowerCase()} en el calendario`}
                            className={`${inputClassName} inline-flex min-w-11 items-center justify-center px-2`}
                        >
                            <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0" />
                        </button>
                        <input
                            ref={nativeInputRef}
                            type="date"
                            value={value || ''}
                            min={min}
                            disabled={disabled}
                            tabIndex={-1}
                            aria-hidden="true"
                            onChange={event => {
                                const nextValue = event.target.value;
                                setSegments(segmentsFromDate(nextValue));
                                setSegmentError('');
                                lastEmittedValue.current = nextValue;
                                onChange(nextValue);
                            }}
                            className="pointer-events-none absolute h-px w-px opacity-0"
                        />
                    </div>
                </div>
            </div>
            {segmentError && <p id={errorId} role="alert" className={`mt-1 text-xs ${errorClassName}`}>{segmentError}</p>}
        </div>
    );
}
