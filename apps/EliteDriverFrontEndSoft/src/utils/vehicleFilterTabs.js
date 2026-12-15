export const VEHICLE_FILTER_TYPES = ['all', 'Sedan', 'SUV', 'PickUp'];

/**
 * Devuelve la etiqueta visible para un tipo de filtro de vehículo.
 * @param {string} type
 * @returns {string}
 */
export const getVehicleFilterLabel = (type) => (type === 'all' ? 'Todos' : type);

/**
 * Normaliza el tipo de filtro inicial evitando valores desconocidos.
 * @param {string | undefined | null} type
 * @returns {string}
 */
export const normalizeVehicleFilterType = (type) => (
    VEHICLE_FILTER_TYPES.includes(type) ? type : 'all'
);

/**
 * Resuelve el siguiente filtro al navegar con teclado en el tablist.
 * Soporta ArrowRight, ArrowLeft, Home y End con envolvente circular.
 * @param {string} currentType
 * @param {string} key
 * @param {string[]} [options]
 * @returns {string | null}
 */
export const getNextVehicleFilterType = (currentType, key, options = VEHICLE_FILTER_TYPES) => {
    if (!Array.isArray(options) || options.length === 0) return null;
    const currentIndex = options.indexOf(currentType);
    const safeIndex = currentIndex === -1 ? 0 : currentIndex;

    switch (key) {
        case 'ArrowRight':
            return options[(safeIndex + 1) % options.length];
        case 'ArrowLeft':
            return options[(safeIndex - 1 + options.length) % options.length];
        case 'Home':
            return options[0];
        case 'End':
            return options[options.length - 1];
        default:
            return null;
    }
};
