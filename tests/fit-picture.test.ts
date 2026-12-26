import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitPicture } from '../src/player/fit-picture.ts';

const screen = { width: 1920, height: 1080 };

test('a picture wider than the screen gets equal bars above and below', () => {
  assert.deepEqual(fitPicture({ width: 3840, height: 1600 }, screen), {
    left: 0, top: 140, width: 1920, height: 800,
  });
});

test('a picture narrower than the screen gets equal bars at the sides', () => {
  assert.deepEqual(fitPicture({ width: 640, height: 480 }, screen), {
    left: 240, top: 0, width: 1440, height: 1080,
  });
});

test('a 16:9 picture fills the screen', () => {
  assert.deepEqual(fitPicture({ width: 1280, height: 720 }, screen), {
    left: 0, top: 0, width: 1920, height: 1080,
  });
});
