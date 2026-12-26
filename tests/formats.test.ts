import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatsFor } from '../src/language/formats.ts';

const english = formatsFor('en-GB');
const portuguese = formatsFor('pt-PT');
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

test('dates follow the language', () => {
  const christmasEve = new Date(2026, 11, 24);
  assert.equal(english.date(christmasEve), '24 December 2026');
  assert.equal(portuguese.date(christmasEve), '24 de dezembro de 2026');
});

test('numbers follow the language', () => {
  assert.equal(english.number(12345.6), '12,345.6');
  assert.equal(withPlainSpaces(portuguese.number(12345.6)), '12 345,6');
});

test('a length follows the language and leaves out empty parts', () => {
  assert.equal(withPlainSpaces(english.duration(6720)), '1 hr 52 mins');
  assert.equal(withPlainSpaces(portuguese.duration(6720)), '1 h 52 min');
  assert.equal(withPlainSpaces(portuguese.duration(2700)), '45 min');
  assert.equal(withPlainSpaces(portuguese.duration(7200)), '2 h');
});

test('a length is rounded to the nearest minute', () => {
  assert.equal(withPlainSpaces(portuguese.duration(3599)), '1 h');
  assert.equal(withPlainSpaces(portuguese.duration(10)), '0 min');
});
