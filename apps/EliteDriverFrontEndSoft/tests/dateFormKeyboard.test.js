import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('DateForm permite edición nativa por teclado y pegado sin interceptar teclas', () => {
    const src = leer('../src/components/forms/DateForm.jsx');
    assert.doesNotMatch(src, /preventTyping/);
    assert.doesNotMatch(src, /onKeyDown/);
    assert.doesNotMatch(src, /onPaste/);
});

test('DateForm asocia avisos de validación y estado al campo correspondiente', () => {
    const src = leer('../src/components/forms/DateForm.jsx');
    assert.match(src, /aria-invalid=/);
    assert.match(src, /aria-describedby=/);
    assert.match(src, /role="alert"/);
    assert.match(src, /role="status"/);
});
