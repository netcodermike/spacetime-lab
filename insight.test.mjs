import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspect} from './physics.js';

test('Cruise comparison · years saved',()=>{
  const rows=inspect(4);
  assert.ok(rows.at(-1)[2]>rows[0][2]);
  assert.equal(inspect(8)[4][2],rows[4][2]*2);
  assert.throws(()=>inspect(-1));
});
