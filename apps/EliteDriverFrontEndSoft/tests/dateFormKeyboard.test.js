import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('DateForm permite edición nativa por teclado y pegado sin interceptar teclas', () => {
    const src = leer('../src/components/forms/DateForm.jsx');
    const dateInput = leer('../src/components/forms/RentalDateInput.jsx');
    assert.doesNotMatch(src + dateInput, /preventTyping/);
    assert.doesNotMatch(src + dateInput, /onKeyDown/);
    assert.doesNotMatch(src + dateInput, /onPaste/);
    assert.match(dateInput, /type="number"/);
    assert.match(dateInput, /step=\{1\}/);
    assert.match(dateInput, /type="date"/);
});

test('DateForm asocia avisos de validación y estado al campo correspondiente', () => {
    const src = leer('../src/components/forms/DateForm.jsx');
    const dateInput = leer('../src/components/forms/RentalDateInput.jsx');
    assert.match(dateInput, /aria-invalid=/);
    assert.match(dateInput, /aria-describedby=/);
    assert.match(src, /role="alert"/);
    assert.match(src, /role="status"/);
});

test('DateForm presenta segmentos en orden ISO y un solo selector nativo', () => {
    const dateInput = leer('../src/components/forms/RentalDateInput.jsx');
    assert.match(dateInput, /part: 'year', label: 'Año'/);
    assert.match(dateInput, /part: 'month', label: 'Mes'/);
    assert.match(dateInput, /part: 'day', label: 'Día'/);
    assert.match(dateInput, /showPicker/);
    assert.match(dateInput, /min=\{min\}/);
    assert.doesNotMatch(leer('../src/components/forms/DateForm.jsx'), /Fecha \(El Salvador\)/);
});
