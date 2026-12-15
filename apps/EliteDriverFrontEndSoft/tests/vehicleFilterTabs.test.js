import test from 'node:test';
import assert from 'node:assert/strict';
import {
    VEHICLE_FILTER_TYPES,
    getVehicleFilterLabel,
    getNextVehicleFilterType,
    normalizeVehicleFilterType
} from '../src/utils/vehicleFilterTabs.js';

test('los filtros incluyen las cuatro opciones esperadas con sus etiquetas', () => {
    assert.deepEqual(VEHICLE_FILTER_TYPES, ['all', 'Sedan', 'SUV', 'PickUp']);
    assert.deepEqual(
        VEHICLE_FILTER_TYPES.map(getVehicleFilterLabel),
        ['Todos', 'Sedan', 'SUV', 'PickUp']
    );
});

test('normalizeVehicleFilterType preserva filtros válidos y usa all como respaldo', () => {
    assert.equal(normalizeVehicleFilterType('PickUp'), 'PickUp');
    assert.equal(normalizeVehicleFilterType('Sedan'), 'Sedan');
    assert.equal(normalizeVehicleFilterType('SUV'), 'SUV');
    assert.equal(normalizeVehicleFilterType('all'), 'all');
    assert.equal(normalizeVehicleFilterType(undefined), 'all');
    assert.equal(normalizeVehicleFilterType('Microbus'), 'all');
});

test('ArrowRight y ArrowLeft recorren las pestañas de filtro con envolvente', () => {
    assert.equal(getNextVehicleFilterType('all', 'ArrowRight'), 'Sedan');
    assert.equal(getNextVehicleFilterType('Sedan', 'ArrowRight'), 'SUV');
    assert.equal(getNextVehicleFilterType('SUV', 'ArrowRight'), 'PickUp');
    assert.equal(getNextVehicleFilterType('PickUp', 'ArrowRight'), 'all');

    assert.equal(getNextVehicleFilterType('all', 'ArrowLeft'), 'PickUp');
    assert.equal(getNextVehicleFilterType('PickUp', 'ArrowLeft'), 'SUV');
});

test('Home y End van al inicio y al final e ignoran otras teclas', () => {
    assert.equal(getNextVehicleFilterType('SUV', 'Home'), 'all');
    assert.equal(getNextVehicleFilterType('all', 'End'), 'PickUp');
    assert.equal(getNextVehicleFilterType('all', 'Enter'), null);
    assert.equal(getNextVehicleFilterType('all', 'Tab'), null);
});
