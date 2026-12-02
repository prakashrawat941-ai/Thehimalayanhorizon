import { describe, expect, it, vi } from 'vitest';
import { requireManagement, managementRoleForSwitcher } from '../../lib/management/guard.js';
import { leadershipDestination } from '../../lib/management/leadership.js';
import { requireUser } from '@/lib/account';

vi.mock('@/lib/account', () => ({ requireUser: vi.fn() }));
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND'); } }));

function fixture({ role = 'founder', aal = 'aal2', directoryError = null, mfaError = null, identity = role ? { role, access_status: 'active', employment_status: 'active' } : null, identityError = null } = {}) {
  const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: role ? { role } : null, error: directoryError }) };
  const identityQuery = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: identity, error: identityError }) };
  const mfa = vi.fn().mockResolvedValue({ data: { currentLevel: aal }, error: mfaError });
  const ctx = { user: { id: 'test-user' }, db: { from: vi.fn(table => { if (table === 'management_members') return query; if (table === 'employees') return identityQuery; throw new Error('Unexpected table'); }), auth: { mfa: { getAuthenticatorAssuranceLevel: mfa } } } };
  vi.mocked(requireUser).mockResolvedValue(ctx);
  return { ctx, query, identityQuery, mfa };
}

describe('Founder access boundary', () => {
  it('checks the signed-in membership and AAL2 before exposing the workspace', async () => {
    const { ctx, query, mfa } = fixture();
    expect(await requireManagement('founder', '/founder')).toMatchObject({ managementRole: 'founder', mfaNeeded: false });
    expect(requireUser).toHaveBeenCalledWith('/founder');
    expect(ctx.db.from).toHaveBeenCalledWith('management_members');
    expect(query.eq).toHaveBeenCalledWith('user_id', 'test-user');
    expect(mfa).toHaveBeenCalledOnce();
    expect(ctx.db.from).toHaveBeenCalledWith('employees');
  });
  it.each(['aal1', null])('does not grant full access at assurance %s', async aal => {
    const { ctx } = fixture({ aal });
    expect(await requireManagement('founder', '/founder')).toMatchObject({ mfaNeeded: true });
    expect(await managementRoleForSwitcher(ctx)).toBeNull();
    expect(ctx.db.from).not.toHaveBeenCalledWith('employees');
  });
  it.each(['ceo','co_founder','employee','admin',null])('rejects a non-Founder membership %s', async role => {
    const { mfa } = fixture({ role });
    await expect(requireManagement('founder', '/founder')).rejects.toThrow('NOT_FOUND');
    expect(mfa).not.toHaveBeenCalled();
  });
  it.each([{ directoryError: new Error('unavailable') }, { mfaError: new Error('unavailable') }])('fails closed on lookup errors', async errors => {
    const { ctx } = fixture(errors);
    await expect(requireManagement('founder', '/founder')).rejects.toThrow(/unavailable/);
    expect(await managementRoleForSwitcher(ctx)).toBeNull();
  });
  it('does not proceed when the user session is absent', async () => {
    vi.mocked(requireUser).mockRejectedValueOnce(new Error('LOGIN_REQUIRED'));
    await expect(requireManagement('founder', '/founder')).rejects.toThrow('LOGIN_REQUIRED');
  });
  it.each([['founder','/founder'],['ceo','/ceo'],['co_founder','/co-founder']])('routes %s only with AAL2', (role,path) => {
    expect(leadershipDestination({role,aal:'aal2'})).toEqual({status:'go',path});
    expect(leadershipDestination({role,aal:'aal1'})).toEqual({status:'mfa'});
  });
  it('routes employees only to their own workspace with AAL2', () => {
    expect(leadershipDestination({role:'employee',aal:'aal2'})).toEqual({status:'go',path:'/employee'});
    expect(leadershipDestination({role:'employee',aal:'aal1'})).toEqual({status:'mfa'});
  });
  it.each([null,{role:'founder',access_status:'suspended',employment_status:'active'},{role:'founder',access_status:'active',employment_status:'ended'},{role:'ceo',access_status:'active',employment_status:'active'}])('denies missing, inactive or mismatched corporate identity %j', async identity => {
    const {ctx}=fixture({identity});
    await expect(requireManagement('founder','/founder')).rejects.toThrow('NOT_FOUND');
    expect(await managementRoleForSwitcher(ctx)).toBeNull();
  });
  it('fails closed when canonical identity lookup fails', async () => {
    const {ctx}=fixture({identityError:new Error('unavailable')});
    await expect(requireManagement('founder','/founder')).rejects.toThrow(/unavailable/);
    expect(await managementRoleForSwitcher(ctx)).toBeNull();
  });
});
