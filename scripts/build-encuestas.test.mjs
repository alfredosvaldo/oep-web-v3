// node --test scripts/build-encuestas.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agregar } from './build-encuestas.mjs';

test('acuerdo neto excluye no aplica y "Otra"', () => {
  const p = agregar('q1', 'x', ['De acuerdo', 'Totalmente de acuerdo', 'En desacuerdo', 'No aplica', '', 'texto libre']);
  assert.equal(p.escala, 'acuerdo');
  assert.equal(p.n, 4);
  assert.equal(p.sinRespuesta, 2);
  assert.equal(p.neto, 33); // (2 − 1) / 3
  assert.deepEqual(p.opciones.at(-1), { label: 'Otra', n: 1 });
});

test('otras escalas no tienen acuerdo neto', () => {
  const p = agregar('q4', 'x', ['Alta', 'Baja', 'Alta']);
  assert.equal(p.escala, 'probabilidad');
  assert.equal(p.neto, null);
});
