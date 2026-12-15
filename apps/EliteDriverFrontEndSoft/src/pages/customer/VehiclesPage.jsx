import { vehicleAvailabilityStatus } from '../../utils/vehicleAvailability.js';
import { rentalToday } from '../../utils/rentalDates.js';
import {
    VEHICLE_FILTER_TYPES,
    getVehicleFilterLabel,
    getNextVehicleFilterType,
    normalizeVehicleFilterType
} from '../../utils/vehicleFilterTabs.js';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useVehicles } from '../../hooks/useVehicles';
import { useDateContext } from '../../context/DateContext';
import DateForm from '../../components/forms/DateForm';
import ReservationService from '../../services/reservationService';
import { useAuth } from '../../hooks/useAuth';
import { goToReservation } from '../../utils/reservationNavigation.js';
import { toast } from 'react-toastify';
import {
    DollarSignIcon,
    HandCoinsIcon,
    MapPin,
    UsersIcon,
    Calendar,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Images
} from "lucide-react";

const isValidImageUrl = (url) => (
    typeof url === 'string' && /^https?:\/\//i.test(url.trim())
);

const getVehicleGalleryImages = (vehicle) => {
    const rawImages = [
        vehicle.mainImageUrl,
        ...(Array.isArray(vehicle.listImageUrls) ? vehicle.listImageUrls : [])
    ];

    return [...new Set(rawImages.filter(isValidImageUrl))];
};

// Componente para cada tarjeta de vehículo — optimizado móvil 44px, lazy, sin PII
const VehicleCard = ({ vehicle, isFiltered = false, isReserved = false }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { startDate, endDate } = useDateContext();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Validar si el rango es de un solo día
    const isSameDayRange = Boolean(startDate || endDate) && (!startDate || !endDate || startDate >= endDate);
    const galleryImages = useMemo(() => getVehicleGalleryImages(vehicle), [vehicle]);
    const hasImages = galleryImages.length > 0;
    const hasMultipleImages = galleryImages.length > 1;
    const currentImage = galleryImages[currentImageIndex];

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [vehicle.id]);

    useEffect(() => {
        if (currentImageIndex >= galleryImages.length) {
            setCurrentImageIndex(0);
        }
    }, [currentImageIndex, galleryImages.length]);

    const showPreviousImage = (event) => {
        event.stopPropagation();
        if (!hasMultipleImages) return;

        setCurrentImageIndex((prev) =>
            prev === 0 ? galleryImages.length - 1 : prev - 1
        );
    };

    const showNextImage = (event) => {
        event.stopPropagation();
        if (!hasMultipleImages) return;

        setCurrentImageIndex((prev) =>
            prev === galleryImages.length - 1 ? 0 : prev + 1
        );
    };

    const proceedReservation = () => {
        goToReservation(navigate, vehicle.id, user);
    };

    const handleReservationClick = () => {
        // Bloquear si está reservado
        if (isReserved) {
            toast.error('Este vehículo está reservado para las fechas seleccionadas.');
            return;
        }

        // Bloquear si la fecha de inicio y fin son iguales
        if (isSameDayRange) {
            toast.error('No se puede alquilar con la misma fecha de inicio y fin.');
            return;
        }

        proceedReservation();
    };

    const isBlocked = isReserved || isSameDayRange;

    // Calcular precio si hay fechas seleccionadas
    const calculation = startDate && endDate && !isSameDayRange
        ? ReservationService.calculateTotalPrice(startDate, endDate, vehicle.pricePerDay ?? vehicle.price)
        : null;

    return (
        <article className={`flex h-full flex-col rounded-2xl border p-3.5 shadow-md sm:p-4 transition-colors duration-200 sm:hover:border-white/30 relative
            ${isFiltered ? 'ring-2 ring-white/30' : ''}
            ${isReserved ? 'border-red-400/60 bg-red-950/20' : 'border-[var(--line-dark)] bg-[var(--graphite-800)]'}
        `}>
            {/* Badge de reservado */}
            {isReserved && (
                <div className="absolute top-2 right-2 bg-red-700 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg z-10">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    Reservado
                </div>
            )}

            {/* Imagen del vehículo — aspect fijo, lazy, cover */}
            <div className={`group w-full aspect-[4/3] bg-neutral-950/80 rounded-xl mb-3 overflow-hidden relative border border-white/10 shadow-inner ${isReserved ? 'opacity-75' : ''}`}>
                {!hasImages && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-neutral-800 to-neutral-950 text-white/35">
                        <Images className="w-10 h-10" aria-hidden="true" />
                        <span className="text-xs font-medium">Sin imagen disponible</span>
                    </div>
                )}

                {hasImages && (
                    <img
                        src={currentImage}
                        alt={`${vehicle.name} — ${vehicle.type}`}
                        loading="lazy"
                        decoding="async"
                        className="relative z-0 w-full h-full object-cover"
                    />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20 pointer-events-none" />

                {vehicle.type && (
                    <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-neutral-900 shadow-lg">
                            {vehicle.type}
                        </span>
                    </div>
                )}

                {hasMultipleImages && (
                    <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                        <Images className="w-3.5 h-3.5" aria-hidden="true" />
                        {currentImageIndex + 1}/{galleryImages.length}
                    </div>
                )}

                {hasMultipleImages && (
                    <>
                        <button
                            type="button"
                            onClick={showPreviousImage}
                            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 min-h-11 min-w-11 w-11 h-11 flex items-center justify-center text-neutral-900 shadow-lg transition hover:bg-white focus-visible:outline-2 focus-visible:outline-white"
                            aria-label="Imagen anterior"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                            type="button"
                            onClick={showNextImage}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 min-h-11 min-w-11 w-11 h-11 flex items-center justify-center text-neutral-900 shadow-lg transition hover:bg-white focus-visible:outline-2 focus-visible:outline-white"
                            aria-label="Imagen siguiente"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>

                        <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1" role="tablist" aria-label="Galería">
                            {galleryImages.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    role="tab"
                                    aria-selected={index === currentImageIndex}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        setCurrentImageIndex(index);
                                    }}
                                    className="min-h-11 min-w-11 p-3 flex items-center justify-center"
                                    aria-label={`Ver imagen ${index + 1} de ${galleryImages.length}`}
                                >
                                    <span className={`h-1.5 rounded-full transition-all duration-300 ${
                                        index === currentImageIndex
                                            ? 'w-7 bg-white shadow-lg'
                                            : 'w-1.5 bg-white/55'
                                    }`} />
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {isReserved && (
                    <div className="absolute inset-0 bg-red-950/35 flex items-center justify-center pointer-events-none">
                        <div className="bg-red-700 text-white px-4 py-2 rounded-lg font-semibold">
                            No Disponible
                        </div>
                    </div>
                )}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white leading-snug break-words">{vehicle.name}</h3>
            <p className="text-white/70 text-sm">{vehicle.type}</p>

            <div className="mt-3">
                <p className="flex flex-wrap items-baseline gap-x-1.5 text-white">
                    <HandCoinsIcon className="w-4 h-4 shrink-0 self-center" aria-hidden="true" />
                    <span className="text-xl font-bold">${Number(vehicle.pricePerDay).toFixed(2)}</span>
                    <span className="text-sm text-white/70">/ día</span>
                </p>
                {calculation && calculation.days > 0 && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-sm text-white/90">
                        <DollarSignIcon className="w-4 h-4 shrink-0 self-center" aria-hidden="true" />
                        <span>Total</span>
                        <span className="font-bold">${Number(calculation.totalPrice).toFixed(2)}</span>
                        <span className="text-white/70">
                            · {calculation.days} día{calculation.days > 1 ? 's' : ''}
                        </span>
                    </p>
                )}
                <p className="mt-1 text-xs text-white/70">IVA incluido en todos los precios</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
                <p className="flex items-center gap-1.5 text-white/90">
                    <UsersIcon className="w-4 h-4 shrink-0" aria-hidden="true" /> {vehicle.capacity}
                    <span className="text-white/70">personas</span>
                </p>
                <p className="flex items-center gap-1.5 text-white/90">
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" /> {vehicle.kilometers} km
                </p>
            </div>

            <div className="mt-auto w-full pt-3">
                <button
                    onClick={handleReservationClick}
                    disabled={isBlocked}
                    aria-disabled={isBlocked}
                    className={`w-full px-4 min-h-11 py-3 rounded-full transition-colors duration-200 shadow-md font-semibold text-base
                        ${isBlocked
                        ? 'bg-neutral-700 border border-neutral-600 text-neutral-300 cursor-not-allowed opacity-70'
                        : 'bg-[var(--brand-red)] border border-[var(--brand-red)] text-white hover:bg-red-800 active:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ivory-50)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--graphite-800)] cursor-pointer'
                    }
                    `}
                >
                    {isReserved ? 'No Disponible' : isSameDayRange ? 'Elige fechas distintas' : 'Ver y reservar'}
                </button>
            </div>
        </article>
    );
};

const VehiclesPage = () => {
    const { vehicles, loading, error } = useVehicles();
    const { startDate, endDate } = useDateContext();
    const location = useLocation();
    const [filteredType, setFilteredType] = useState(() => normalizeVehicleFilterType(location.state?.type));
    const tabListRef = useRef(null);
    const tabRefs = useRef({});
    const [scrollCue, setScrollCue] = useState({ left: false, right: false });

    const updateScrollCue = useCallback(() => {
        const el = tabListRef.current;
        if (!el) return;
        const hasOverflow = el.scrollWidth > el.clientWidth + 1;
        setScrollCue({
            left: hasOverflow && el.scrollLeft > 2,
            right: hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 2
        });
    }, []);

    useEffect(() => {
        updateScrollCue();
        window.addEventListener('resize', updateScrollCue);
        return () => window.removeEventListener('resize', updateScrollCue);
    }, [updateScrollCue, loading, availabilityLoading]);

    const scrollTabIntoView = useCallback((el) => {
        if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
    }, []);

    const handleFilterTabKeyDown = useCallback((currentType, event) => {
        const nextType = getNextVehicleFilterType(currentType, event.key);
        if (!nextType) return;

        event.preventDefault();
        setFilteredType(nextType);
        const nextTab = tabRefs.current[nextType];
        if (nextTab) {
            nextTab.focus();
            scrollTabIntoView(nextTab);
        }
    }, [scrollTabIntoView]);

    // Si viene de Detalle por tipo, pre-filtrar una vez
    useEffect(() => {
        if (location.state?.type && ['Sedan', 'SUV', 'PickUp'].includes(location.state.type)) {
            setFilteredType(location.state.type);
        }
    }, [location.state?.type]);

    // Estados para disponibilidad (endpoint público sin PII)
    const [reservedIds, setReservedIds] = useState([]);
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [availabilityError, setAvailabilityError] = useState(null);

    // Definir si hay filtros de fecha activos
    const hasDateFilter = Boolean(startDate && endDate && startDate < endDate);

    // Obtener disponibilidad solo cuando hay rango válido. Sin fechas no se bloquea nada.
    useEffect(() => {
        if (!startDate || !endDate) {
            setReservedIds([]);
            setAvailabilityError(null);
            return;
        }
        // Rango inválido (mismo día o invertido): no llamar API, el botón ya explica
        if (startDate >= endDate) {
            setReservedIds([]);
            return;
        }
        let cancelled = false;
        const fetchAvailability = async () => {
            try {
                setAvailabilityLoading(true);
                setAvailabilityError(null);
                const data = await ReservationService.getAvailability(startDate, endDate);
                if (cancelled) return;
                const ids = [...new Set((Array.isArray(data) ? data : [])
                    .map(r => r.vehicleId)
                    .filter(Boolean))];
                setReservedIds(ids);
            } catch (err) {
                if (cancelled) return;
                setReservedIds([]);
                setAvailabilityError('No se pudo verificar disponibilidad. Intenta nuevamente antes de reservar.');
            } finally {
                if (!cancelled) setAvailabilityLoading(false);
            }
        };

        fetchAvailability();
        return () => { cancelled = true; };
    }, [startDate, endDate]);

    // IDs de vehículos reservados (viene del endpoint sin PII)
    const reservedVehicleIds = useMemo(() => reservedIds, [reservedIds]);

    // Filtrar vehículos disponibles
    let filteredVehicles = vehicles.filter(vehicle => {
        // Solo mostrar vehículos activos.
        const isActive = vehicleAvailabilityStatus(vehicle, startDate || rentalToday(), endDate || startDate || rentalToday()) === 'active';

        // Filtrar por tipo si no es 'all'
        const typeMatch = filteredType === 'all' || vehicle.type === filteredType;

        return isActive && typeMatch;
    });

    // Separar vehículos disponibles y reservados
    const availableVehicles = filteredVehicles.filter(v => !reservedVehicleIds.includes(v.id));
    const reservedVehicles = filteredVehicles.filter(v => reservedVehicleIds.includes(v.id));

    // Manejo de estados de carga y error (solo pantalla completa en carga inicial para conservar el foco en los filtros)
    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--graphite-950)] px-4 sm:px-6 pt-24 pb-10 flex items-center justify-center">
                <div className="text-center bg-[var(--graphite-900)] p-8 rounded-2xl border border-[var(--line-dark)]" role="status" aria-live="polite">
                    <div className="animate-spin motion-reduce:animate-none rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" aria-hidden="true"></div>
                    <p className="text-white">Cargando vehículos…</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[var(--graphite-950)] px-4 sm:px-6 pt-24 pb-10 flex items-center justify-center">
                <div className="text-center bg-[var(--graphite-900)] p-8 rounded-2xl border border-[var(--line-dark)]">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <p className="text-red-400 mb-4">Error: {error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-white/20 text-white px-6 min-h-11 py-2.5 rounded-lg hover:bg-white/30 transition-colors duration-200"
                    >
                        Reintentar
                    </button>
                </div>
            </div>
        );
    }

    const formatDate = (dateStr) => {
        // dateStr viene yyyy-MM-dd del input, evitar desfase UTC
        const s = String(dateStr ?? '').slice(0, 10);
        const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (m) return `${m[3]}/${m[2]}/${m[1]}`;
        const date = new Date(s);
        if (Number.isNaN(date.getTime())) return s;
        return date.toLocaleDateString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    return (
        <div className="min-h-screen bg-[var(--graphite-950)] text-white px-4 sm:px-6 pt-24 pb-24 md:pb-10">
            <h1 className="mx-auto w-full max-w-7xl text-2xl font-bold mb-6 text-white">Vehículos Disponibles</h1>

            {/* Filtros */}
            <div className="mx-auto mb-8 w-full max-w-7xl">
                {/* Mobile: filtros + fechas apilados */}
                <div className="md:hidden mb-4">
                    <div className="relative bg-[var(--graphite-800)] border border-[var(--line-dark)] rounded-2xl p-2 shadow-sm">
                        <div
                            ref={tabListRef}
                            onScroll={updateScrollCue}
                            className="overflow-x-auto snap-x snap-mandatory"
                            role="tablist"
                            aria-label="Filtrar por tipo"
                        >
                            <div className="flex items-center gap-1.5 min-w-max">
                                {VEHICLE_FILTER_TYPES.map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        ref={(el) => { tabRefs.current[type] = el; }}
                                        role="tab"
                                        aria-selected={filteredType === type}
                                        tabIndex={filteredType === type ? 0 : -1}
                                        onClick={() => setFilteredType(type)}
                                        onFocus={(e) => scrollTabIntoView(e.currentTarget)}
                                        onKeyDown={(e) => handleFilterTabKeyDown(type, e)}
                                        className={`snap-start shrink-0 min-h-11 min-w-11 px-3 py-2.5 rounded-3xl text-sm font-semibold transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 ${
                                            filteredType === type
                                                ? 'bg-white text-neutral-900 shadow-md'
                                                : 'bg-white/10 text-white active:bg-white/20 border border-white/30'
                                        }`}
                                    >
                                        {getVehicleFilterLabel(type)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {scrollCue.left && (
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-1 left-1 w-7 rounded-l-2xl bg-gradient-to-r from-neutral-900/90 to-transparent flex items-center justify-start pl-1"
                            >
                                <ChevronLeft className="w-4 h-4 text-white/80" />
                            </div>
                        )}
                        {scrollCue.right && (
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-1 right-1 w-7 rounded-r-2xl bg-gradient-to-l from-neutral-900/90 to-transparent flex items-center justify-end pr-1"
                            >
                                <ChevronRight className="w-4 h-4 text-white/80" />
                            </div>
                        )}
                    </div>

                    {/* Formulario de fechas debajo en mobile */}
                    <div className="mt-4">
                        <DateForm variant="vehicles" />
                    </div>
                </div>

                {/* Layout normal en desktop */}
                <div className="hidden md:flex flex-wrap items-end gap-3 bg-[var(--graphite-800)] border border-[var(--line-dark)] rounded-2xl p-3 shadow-sm">
                    {VEHICLE_FILTER_TYPES.map(type => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => setFilteredType(type)}
                            aria-pressed={filteredType === type}
                            className={`px-6 min-h-11 py-2.5 rounded-3xl text-sm font-semibold transition-colors duration-200 ${
                                filteredType === type
                                    ? 'bg-white text-neutral-900 shadow-md'
                                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/30'
                            }`}
                        >
                            {getVehicleFilterLabel(type)}
                        </button>
                    ))}

                    {/* Formulario de fechas al final en desktop */}
                    <div className="ml-auto">
                        <DateForm variant="vehicles" />
                    </div>
                </div>
            </div>

            {/* Mostrar información de filtros activos */}
            {hasDateFilter && (
                <div className="mx-auto mb-6 w-full max-w-7xl p-4 sm:p-6 bg-[var(--graphite-800)] border border-[var(--line-dark)] rounded-2xl">
                    <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-[var(--ivory-100)] shrink-0" aria-hidden="true" />
                        <p className="text-[var(--ivory-100)] text-sm sm:text-base">
                            Mostrando disponibilidad del {formatDate(startDate)} al {formatDate(endDate)}
                        </p>
                    </div>
                    {availabilityLoading && (
                        <p role="status" className="text-[var(--ivory-100)] text-sm mt-2">Verificando disponibilidad...</p>
                    )}
                    {availabilityError && (
                        <p className="text-red-300 text-sm mt-2">{availabilityError}</p>
                    )}
                    {reservedVehicles.length > 0 && (
                        <p className="text-[var(--ivory-100)] text-sm mt-2">
                            {reservedVehicles.length} vehículo{reservedVehicles.length > 1 ? 's' : ''} reservado{reservedVehicles.length > 1 ? 's' : ''} para estas fechas
                        </p>
                    )}
                </div>
            )}

            {/* Mensaje cuando no hay vehículos disponibles */}
            {filteredVehicles.length === 0 && (
                <div className="mx-auto w-full max-w-7xl text-center py-12">
                    <div className="mx-auto max-w-2xl bg-[var(--graphite-800)] border border-[var(--line-dark)] rounded-2xl p-6 sm:p-8 shadow-md">
                        <h3 className="text-xl font-semibold text-white mb-4">
                            No hay vehículos disponibles
                        </h3>
                        <p className="text-white/70 mb-4">
                            {hasDateFilter
                                ? 'No hay vehículos disponibles para las fechas seleccionadas.'
                                : 'Actualmente no hay vehículos disponibles para alquilar.'
                            }
                        </p>
                        {hasDateFilter && (
                            <p className="text-white/60 text-sm">
                                Intenta seleccionar otras fechas o contacta con nosotros para más opciones.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Grid de vehículos disponibles */}
            {availableVehicles.length > 0 && (
                <div className="mx-auto mb-8 w-full max-w-7xl">
                    <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[var(--ivory-100)]" aria-hidden="true" />
                        Disponibles ({availableVehicles.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
                        {availableVehicles.map(vehicle => (
                            <VehicleCard
                                key={vehicle.id}
                                vehicle={vehicle}
                                isFiltered={hasDateFilter}
                                isReserved={false}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Grid de vehículos reservados (solo si hay fechas seleccionadas) */}
            {hasDateFilter && reservedVehicles.length > 0 && (
                <div className="mx-auto w-full max-w-7xl">
                    <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-400" aria-hidden="true" />
                        No Disponibles ({reservedVehicles.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
                        {reservedVehicles.map(vehicle => (
                            <VehicleCard
                                key={vehicle.id}
                                vehicle={vehicle}
                                isFiltered={hasDateFilter}
                                isReserved={true}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VehiclesPage;
