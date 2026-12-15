import React, { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDateContext } from '../../context/DateContext';
import { formatRentalDate, rentalToday } from '../../utils/rentalDates.js';
import { evaluateRentalDateInput } from '../../utils/rentalSelection.js';

const DateForm = ({ variant = 'default', onSearch }) => {
  const navigate = useNavigate();
  const fieldId = useId();
  const { startDate, endDate, updateDates } = useDateContext();
  const [startDraft, setStartDraft] = useState(startDate || '');
  const [endDraft, setEndDraft] = useState(endDate || '');
  const [startError, setStartError] = useState('');
  const [endError, setEndError] = useState('');

  const todayLocal = rentalToday;

  useEffect(() => {
    if (startDate) {
      setStartDraft(startDate);
      setStartError('');
    } else if (!startError) {
      setStartDraft('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate]);

  useEffect(() => {
    if (endDate) {
      setEndDraft(endDate);
      setEndError('');
    } else if (!endError && !startError) {
      setEndDraft('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endDate]);

  const handleDateChange = (field, value) => {
    const result = evaluateRentalDateInput({
      field,
      value,
      startDate: startDraft,
      endDate: endDraft,
      today: todayLocal(),
    });
    setStartDraft(result.startDraft);
    setEndDraft(result.endDraft);
    setStartError(result.startError);
    setEndError(result.endError);
    updateDates(result.nextSelection.startDate, result.nextSelection.endDate);
  };

  const handleSearch = () => {
    if (!startDate || !endDate || endDate <= startDate) return;
    if (onSearch) {
      onSearch({ startDate, endDate });
    } else {
      navigate('/customer/vehicles');
    }
  };

  const homeStyles = {
    container: `
      bg-[var(--graphite-900)]/95 backdrop-blur-md py-6 px-8 rounded-2xl
      shadow-2xl border border-[var(--line-dark)] w-full max-w-2xl min-w-0
      transition-all duration-300
    `,
    title: 'text-white text-lg font-semibold mb-4 text-center',
    label: 'text-white/90 font-medium text-sm block mb-2',
    input: `
      date-input
      w-full min-w-0 bg-[var(--graphite-800)] border border-[var(--line-dark)]
      rounded-lg px-4 py-3 text-white placeholder-white/60
      focus:outline-none focus:ring-2 focus:ring-[var(--ivory-50)]
      focus:border-[var(--ivory-50)] transition-all duration-200
      hover:border-white/40
    `,
    button: `
      w-full bg-[var(--brand-red)]
      hover:bg-red-800
      text-white font-semibold py-3 px-6 rounded-lg
      transition-all duration-200 transform hover:scale-105
      shadow-lg hover:shadow-xl
      focus:outline-none focus:ring-2 focus:ring-[var(--ivory-50)] focus:ring-offset-2 focus:ring-offset-[var(--graphite-900)]
    `
  };

  const homeMobileStyles = {
    container: `
      bg-[var(--graphite-900)]/95 backdrop-blur-sm py-5 px-5 rounded-2xl
      shadow-lg border border-[var(--line-dark)] w-full max-w-sm
      transition-colors duration-300
    `,
    title: 'text-white text-base font-semibold mb-4 text-center',
    label: 'text-white/90 font-medium text-xs block mb-1.5',
    input: `
      date-input
      w-full min-w-0 bg-[var(--graphite-800)] border border-[var(--line-dark)]
      rounded-lg px-1 py-2.5 min-h-11 text-white placeholder-white/60 text-base
      focus:outline-none focus:ring-2 focus:ring-[var(--ivory-50)]
      focus:border-[var(--ivory-50)] transition-colors duration-200
      hover:border-white/40
    `,
    button: `
      w-full bg-[var(--brand-red)]
      hover:bg-red-800
      text-white font-semibold py-2.5 px-5 min-h-11 rounded-lg text-sm
      transition-all duration-200 transform active:scale-95
      shadow-lg hover:shadow-xl
      focus:outline-none focus:ring-2 focus:ring-[var(--ivory-50)] focus:ring-offset-2 focus:ring-offset-[var(--graphite-900)]
    `
  };

  const vehiclesStyles = {
    container: 'grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 w-full md:flex md:items-start md:gap-4 md:w-auto',
    title: 'text-white text-sm font-medium',
    label: 'text-white font-medium text-xs block mb-1',
    input: `
      date-input
      bg-[var(--ivory-50)] text-[var(--ink-900)] border border-[var(--line-light)] rounded-lg px-3 py-2 text-base min-h-11
      focus:outline-none focus:ring-2 focus:ring-[var(--ink-900)]
      focus:border-[var(--ink-900)] transition-all duration-200
      w-full min-w-0 md:w-38 cursor-pointer
    `,
    button: `
      bg-[var(--graphite-900)] hover:bg-[var(--graphite-800)]
      text-white font-semibold py-2 px-4 rounded-lg text-sm
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-neutral-500
    `
  };

  const styles =
    variant === 'homeMobile'
      ? homeMobileStyles
      : variant === 'home'
      ? homeStyles
      : vehiclesStyles;

  const statusId = variant === 'vehicles' ? undefined : `${fieldId}-status`;

  const renderDateField = ({
    name,
    label,
    value,
    min,
    error,
    fallbackDescribedBy,
    wrapperClassName,
  }) => {
    const inputId = `${fieldId}-${name}`;
    const errorId = `${inputId}-error`;
    const formattedId = `${inputId}-formatted`;
    const describedBy = [
      error && errorId,
      formattedId,
      fallbackDescribedBy,
    ].filter(Boolean).join(' ');

    return (
      <div className={wrapperClassName}>
        <label htmlFor={inputId} className={styles.label}>{label}</label>
        <input
          id={inputId}
          type="date"
          value={value}
          onChange={(e) => handleDateChange(name, e.target.value)}
          min={min}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${styles.input} ${error ? 'border-amber-300 ring-1 ring-amber-300/70' : ''}`}
        />
        <p id={formattedId} className="mt-1 text-xs text-white/80">
          Fecha (El Salvador): {value ? formatRentalDate(value) : 'sin seleccionar'}
        </p>
        {error && (
          <p id={errorId} role="alert" className="mt-1 text-xs text-amber-200">
            {error}
          </p>
        )}
      </div>
    );
  };

  // Variante vehicles (horizontal)
  if (variant === 'vehicles') {
    return (
      <div className={styles.container}>
        {renderDateField({
          name: 'start',
          label: 'Desde:',
          value: startDraft,
          min: todayLocal(),
          error: startError,
          wrapperClassName: 'min-w-0',
        })}
        {renderDateField({
          name: 'end',
          label: 'Hasta:',
          value: endDraft,
          min: startDate || todayLocal(),
          error: endError,
          wrapperClassName: 'min-w-0',
        })}
      </div>
    );
  }

  // Variante home / homeMobile (vertical)
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Reserva tu vehículo</h3>

      <div className="flex flex-col gap-3">
        <div
          className={
            variant === 'homeMobile'
              ? 'flex flex-col gap-3'
              : 'flex items-start gap-4'
          }
        >
          {renderDateField({
            name: 'start',
            label: 'Desde:',
            value: startDraft,
            min: todayLocal(),
            error: startError,
            wrapperClassName: 'flex-1 w-full',
          })}
          {renderDateField({
            name: 'end',
            label: 'Hasta:',
            value: endDraft,
            min: startDate || todayLocal(),
            error: endError,
            fallbackDescribedBy: statusId,
            wrapperClassName: 'flex-1 w-full',
          })}
        </div>

        <p id={statusId} role="status" className="text-sm text-white/90">Elige la devolución después de la entrega.</p>
        <button disabled={!startDate || !endDate || endDate <= startDate} onClick={handleSearch} className={`${styles.button} min-h-11`}>
          Buscar Vehículos
        </button>
      </div>
    </div>
  );
};

export default DateForm;
