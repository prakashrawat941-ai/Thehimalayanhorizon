import assert from 'node:assert/strict';
import { test } from 'node:test';
import { managementDecisionSchema } from '../../web/lib/foundation/management-decision.mjs';

const decision = { id: '00000000-0000-0000-0000-000000000001', action: 'approved', note: 'Reviewed the listing.' };

test('accepts the existing management decisions and note limits', () => {
  for (const action of ['approved', 'returned', 'completed']) {
    assert.equal(managementDecisionSchema.safeParse({ ...decision, action }).success, true);
  }
  assert.equal(managementDecisionSchema.safeParse({ ...decision, note: 'a'.repeat(500) }).success, true);
});

test('rejects malformed IDs, unsupported transitions and invalid notes', () => {
  for (const invalid of [{ id: 'wrong' }, { action: 'published' }, { note: '' }, { note: 'a'.repeat(501) }]) {
    assert.equal(managementDecisionSchema.safeParse({ ...decision, ...invalid }).success, false);
  }
});
