import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {digitalIdQr} from '../../web/lib/management/digital-id-qr.mjs';
// Reference matrices generated independently using Python qrcode 8.2, version 3-L, mask 0, byte mode.
test('QR matrices match independent reference',()=>{
 for(const [uuid,expected] of [
 ['00000000-0000-0000-0000-000000000000','889e1031e0e24596eb6529942e3b3f0dd81ad17a248fc47304d8f6dc1aa64258'],
 ['12345678-1234-1234-1234-123456789abc','c9c534639bb8557545785d67ebf9d7036013d15aab25b02140a7a1fa41948d61']]){
  const matrix=digitalIdQr(uuid);
  assert.equal(matrix.length,29);assert.ok(matrix.every(row=>row.length===29&&row.every(v=>typeof v==='boolean')));
  assert.equal(createHash('sha256').update(matrix.flat().map(Number).join('')).digest('hex'),expected);
 }
});
test('reject non-UUID payloads',()=>{
 for(const value of [null,'','employee name','https://example.com','12345678-1234-1234-1234-123456789abz'])assert.throws(()=>digitalIdQr(value));
});
