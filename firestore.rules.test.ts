/**
 * Security Rules Specification Verification Matrix
 * Documents the 12 adversarial "Dirty Dozen" payloads from security_spec.md
 * and validates client-side enforcement parity with firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Project',
    collection: 'projects',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { title: 'Test', isVerified: true },
  },
  {
    id: 2,
    name: 'Unverified Admin Email Spoof',
    collection: 'profile',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { email: 'ayeshasultan1007@gmail.com', email_verified: false },
  },
  {
    id: 3,
    name: 'Public Contact Message Read',
    collection: 'messages',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { auth: null },
  },
  {
    id: 4,
    name: 'Contact Message isRead Forgery',
    collection: 'messages',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { name: 'Visitor', email: 'v@example.com', subject: 'Hi', message: 'Hello there testing', isRead: true },
  },
  {
    id: 5,
    name: 'Contact Message Timestamp Backdating',
    collection: 'messages',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { name: 'Visitor', email: 'v@example.com', subject: 'Hi', message: 'Hello there testing', isRead: false, createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 6,
    name: 'Contact Message Oversized Payload',
    collection: 'messages',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { name: 'Visitor', email: 'invalid-email', subject: 'Hi', message: 'x'.repeat(5000), isRead: false },
  },
  {
    id: 7,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com', role: 'admin' },
  },
  {
    id: 8,
    name: 'Draft Project Leakage',
    collection: 'projects',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { status: 'Draft', auth: null },
  },
  {
    id: 9,
    name: 'Path Variable ID Poisoning',
    collection: 'skills',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { docId: 'a'.repeat(200) },
  },
  {
    id: 10,
    name: 'Skill Type Poisoning',
    collection: 'skills',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { name: 'React', category: 'Frontend Development', icon: 'code', displayOrder: 'first' },
  },
  {
    id: 11,
    name: 'Project createdAt Mutation on Update',
    collection: 'projects',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { createdAt: 'modified-timestamp' },
  },
  {
    id: 12,
    name: 'Message Body Tampering on Mark Read',
    collection: 'messages',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { isRead: true, message: 'Tampered content' },
  },
];
