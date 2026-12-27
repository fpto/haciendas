import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluationAge } from '../src/lib/evaluationAge';

test('tiempo desde la última evaluación, incluidos corrales sin registros', () => {
  const now = Date.UTC(2026, 11, 27, 12);
  assert.equal(evaluationAge(undefined, now), 'Sin evaluaciones');
  for (const [minutes, label] of [[0,'hace un momento'], [1,'hace 1 minuto'], [59,'hace 59 minutos'], [60,'hace 1 hora'], [1439,'hace 23 horas'], [1440,'hace 1 día'], [3000,'hace 2 días']] as const) {
    assert.equal(evaluationAge(new Date(now - minutes * 60000), now), label);
  }
});
