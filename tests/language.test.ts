import assert from 'node:assert/strict';
import { test } from 'node:test';
import { languageFor } from '../src/language/language.ts';

test('a TV in any Portuguese gets European Portuguese', () => {
  assert.equal(languageFor('pt-PT'), 'pt-PT');
  assert.equal(languageFor('pt-BR'), 'pt-PT');
  assert.equal(languageFor('pt'), 'pt-PT');
});

test('a TV in any other language gets British English', () => {
  assert.equal(languageFor('en-US'), 'en-GB');
  assert.equal(languageFor('fr-FR'), 'en-GB');
  assert.equal(languageFor('pth'), 'en-GB');
});
