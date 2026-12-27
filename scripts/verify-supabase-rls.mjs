/**
 * Live Supabase Integration & Negative-Path RLS Security Verification
 * Tests User A vs User B isolation, atomic RPC duplicate prevention,
 * balance adjustment audit enforcement, and private Storage folder isolation.
 */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createClient } = require('../apps/web/node_modules/@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://xtwfwwuvfdubinubblad.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_BHeARU0HqBS69A5WJ2UE-g_w2ZBSWdL';

const ts = Date.now();
const userAEmail = `tigomara.test.a.${ts}@example.com`;
const userBEmail = `tigomara.test.b.${ts}@example.com`;
const password = `TigomaraTest!${ts}`;

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

async function main() {
  const anon = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const clientA = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const clientB = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });

  console.log('1) Testing unauthenticated anon access rejection...');
  const anonWallets = await anon.from('wallets').select('*');
  assert(Boolean(anonWallets.error) || (anonWallets.data && anonWallets.data.length === 0), 'anon cannot read private wallets');

  console.log('2) Testing User A & User B registration...');
  const signA = await clientA.auth.signUp({ email: userAEmail, password, options: { data: { full_name: 'Test User A' } } });
  if (signA.error) {
    console.log(`  INFO: SignUp returned error (${signA.error.message}). Checking Auth configuration.`);
    return { status: 'BLOCKED_EMAIL_AUTH', reason: signA.error.message };
  }
  if (!signA.data.session) {
    console.log('  INFO: Email confirmation is enabled on Supabase project; cannot auto-sign-in synthetic test users without confirming email or using service key.');
    return { status: 'EMAIL_CONFIRM_ENABLED', userAId: signA.data.user?.id };
  }

  const signB = await clientB.auth.signUp({ email: userBEmail, password, options: { data: { full_name: 'Test User B' } } });
  assert(!signB.error && Boolean(signB.data.session), 'User B signed up & authenticated');

  const uidA = signA.data.user.id;
  const uidB = signB.data.user.id;

  console.log('3) Testing signup trigger default categories...');
  const catsA = await clientA.from('categories').select('id, kind');
  assert(!catsA.error && catsA.data.length === 16, `User A provisioned with 16 default categories (got ${catsA.data?.length})`);

  console.log('4) Testing wallet creation, transfer RPC, payment reminder dedup, and adjustment validation...');
  const w1Res = await clientA.from('wallets').insert({
    user_id: uidA, name: 'Test GCash', template_key: 'gcash', wallet_type: 'ewallet', opening_balance: 5000,
  }).select().single();
  assert(!w1Res.error && w1Res.data.id, 'User A created wallet 1');

  const w2Res = await clientA.from('wallets').insert({
    user_id: uidA, name: 'Test Maya Savings', template_key: 'maya', wallet_type: 'savings', opening_balance: 1000,
  }).select().single();
  assert(!w2Res.error && w2Res.data.id, 'User A created wallet 2');

  const w1 = w1Res.data;
  const w2 = w2Res.data;

  // Same-wallet transfer must fail
  const badTr = await clientA.rpc('create_wallet_transfer', {
    p_source_wallet_id: w1.id, p_destination_wallet_id: w1.id, p_amount: 100,
  });
  assert(Boolean(badTr.error), 'Same-wallet transfer rejected by server RPC');

  // Valid transfer + idempotency
  const idem = `tr-${ts}`;
  const tr1 = await clientA.rpc('create_wallet_transfer', {
    p_source_wallet_id: w1.id, p_destination_wallet_id: w2.id, p_amount: 500, p_idempotency_key: idem,
  });
  const tr2 = await clientA.rpc('create_wallet_transfer', {
    p_source_wallet_id: w1.id, p_destination_wallet_id: w2.id, p_amount: 500, p_idempotency_key: idem,
  });
  assert(!tr1.error && !tr2.error && tr1.data.id === tr2.data.id, 'Transfer idempotency prevents duplicates');

  // Balance adjustment requires reason
  const badAdj = await clientA.rpc('record_balance_adjustment', {
    p_wallet_id: w1.id, p_amount_delta: 25, p_reason: 'x',
  });
  assert(Boolean(badAdj.error), 'Short/empty balance adjustment reason rejected');

  const goodAdj = await clientA.rpc('record_balance_adjustment', {
    p_wallet_id: w1.id, p_amount_delta: 25, p_reason: 'Cash recount verification',
  });
  assert(!goodAdj.error, 'Audited balance adjustment succeeded');

  // Payment reminder paid twice => EXACTLY ONE expense!
  const remRes = await clientA.from('payment_reminders').insert({
    user_id: uidA, name: 'Test Internet Bill', payment_type: 'internet', amount: 1500, due_date: '2026-12-30',
  }).select().single();
  assert(!remRes.error, 'User A created payment reminder');
  const pay1 = await clientA.rpc('mark_payment_reminder_paid', {
    p_reminder_id: remRes.data.id, p_wallet_id: w1.id, p_actual_amount: 1500,
  });
  const pay2 = await clientA.rpc('mark_payment_reminder_paid', {
    p_reminder_id: remRes.data.id, p_wallet_id: w1.id, p_actual_amount: 1500,
  });
  assert(!pay1.error && !pay2.error && pay2.data.duplicate_prevented === true, 'Second mark_payment_reminder_paid prevented duplicate');
  const remTxs = await clientA.from('transactions').select('id').eq('payment_reminder_id', remRes.data.id);
  assert(remTxs.data?.length === 1, 'EXACTLY ONE confirmed expense created for payment reminder');

  console.log('5) Testing cross-user RLS isolation (User B attacking User A)...');
  const bReadW = await clientB.from('wallets').select('*').eq('id', w1.id);
  assert(!bReadW.error && bReadW.data.length === 0, 'User B cannot SELECT User A wallet');

  const bUpdateW = await clientB.from('wallets').update({ name: 'HACKED' }).eq('id', w1.id).select();
  assert(!bUpdateW.error && bUpdateW.data.length === 0, 'User B cannot UPDATE User A wallet');

  const bDeleteW = await clientB.from('wallets').delete().eq('id', w1.id).select();
  assert(!bDeleteW.error && bDeleteW.data.length === 0, 'User B cannot DELETE User A wallet');

  const bTransferA = await clientB.rpc('create_wallet_transfer', {
    p_source_wallet_id: w1.id, p_destination_wallet_id: w2.id, p_amount: 50,
  });
  assert(Boolean(bTransferA.error), 'User B cannot transfer funds from User A wallets');

  // Reassign ownership attack must fail WITH CHECK
  const aSteal = await clientA.from('wallets').update({ user_id: uidB }).eq('id', w1.id);
  assert(Boolean(aSteal.error), 'User A cannot reassign wallet user_id to User B (WITH CHECK enforced)');

  console.log('6) Testing private Storage folder isolation...');
  const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
  const aUp = await clientA.storage.from('receipts').upload(`${uidA}/test-rls.png`, fakePng, { contentType: 'image/png' });
  assert(!aUp.error, 'User A can upload to own receipts folder');

  const bReadObj = await clientB.storage.from('receipts').download(`${uidA}/test-rls.png`);
  assert(Boolean(bReadObj.error), 'User B cannot download User A private receipt');

  const bSpoofUp = await clientB.storage.from('receipts').upload(`${uidA}/evil.png`, fakePng, { contentType: 'image/png' });
  assert(Boolean(bSpoofUp.error), 'User B cannot upload into User A receipts folder');

  // Cleanup
  await clientA.storage.from('receipts').remove([`${uidA}/test-rls.png`]);
  await clientA.rpc('delete_my_account_data');
  await clientB.rpc('delete_my_account_data');

  console.log('ALL LIVE SUPABASE RLS & RPC SECURITY CHECKS PASSED.');
  return { status: 'PASSED' };
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
