import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { I0, I1, J0, J1, built } from '../src/core/frame.js';
test('every tile called built has its map picture, and no other tile has one', () => { const have = new Set(fs.readdirSync('public/ui/map')); for (let j = J0 - 1; j <= J1; j++) for (let i = I0 - 1; i <= I1; i++) assert.equal(have.has(`${i}_${j}.webp`), built(i, j), `${i}_${j}`); });
