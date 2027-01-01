import assert from 'node:assert/strict';
import { isSafeNext } from '../app/utils/redirect.ts';

const origin = 'http://localhost:3000';
assert.equal(isSafeNext('/reset-password', origin), true);
assert.equal(isSafeNext('/dashboard#transaksi', origin), true);
assert.equal(isSafeNext('//evil.com', origin), false);
assert.equal(isSafeNext('/\\evil.com', origin), false);
assert.equal(isSafeNext('https://evil.com/phish', origin), false);
assert.equal(isSafeNext(null, origin), false);
assert.equal(isSafeNext('', origin), false);

console.log('All security checks passed.');
