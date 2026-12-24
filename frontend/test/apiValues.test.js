import test from 'node:test';
import assert from 'node:assert/strict';
import { formatApiValue, getAlertTypeLabel, getSourcePresentation, normalizeApiValue } from '../src/utils/apiValues.js';

test('API enum normalization is case-insensitive', () => {
  assert.equal(normalizeApiValue(' online '), 'online');
  assert.equal(formatApiValue('offline'), 'OFFLINE');
});

test('measurement source presentation preserves real and simulated semantics', () => {
  assert.deepEqual(getSourcePresentation('real'), { label: 'REAL', className: 'real' });
  assert.deepEqual(getSourcePresentation('SIMULATED'), { label: 'SIMULATED', className: 'simulated' });
  assert.equal(getSourcePresentation(undefined).className, 'unknown');
});

test('backend alert types receive readable French labels', () => {
  assert.equal(getAlertTypeLabel('OFFLINE'), 'Appareil hors ligne');
  assert.equal(getAlertTypeLabel('threshold'), 'Dépassement de seuil');
});
