// Run in two time zones (specs section 9):
//   TZ=Europe/Sofia node --test test/
//   TZ=UTC node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  callBlock, inspectionMonths, markCalled, markSent, nextReminderDate, nextServiceDate, reminderDaysBefore,
  sendBlock, sentInThisCycle, startNewCycle, startNewSend, statusOf, withComputed,
} from '../lib/reminders.js';

const SETTINGS = { weeklyDaysOff: [0, 1], holidays: [] };

function customer(extra = {}) {
  return {
    id: 'c001', name: 'Тест Клиент', phone: '+359880000001', carModel: 'Тест', carPlate: 'PB0001TT',
    lastServiceDate: '2025-11-24', smsSentAt: null,
    ...extra,
  };
}

test('the expiry date is the last inspection + 1 year', () => {
  assert.equal(nextServiceDate('2026-04-13'), '2027-04-13');
});

test('29 February gives 28 February', () => {
  assert.equal(nextServiceDate('2024-02-29'), '2025-02-28');
});

test('the expiry date does not move off a Sunday or a holiday', () => {
  // 15.11.2026 is a Sunday.
  const c = withComputed(customer({ lastServiceDate: '2025-11-15' }),
    { weeklyDaysOff: [0, 1], holidays: ['2026-11-15'] }, '2026-01-01');
  assert.equal(c.nextServiceDate, '2026-11-15');
});

test('the reminder is 7 days before the expiry', () => {
  // Expiry Tuesday 24.11.2026 → reminder Tuesday 17.11.2026.
  assert.equal(nextReminderDate('2026-11-24', SETTINGS), '2026-11-17');
});

test('a reminder on a Sunday moves to Saturday', () => {
  assert.equal(nextReminderDate('2026-11-22', SETTINGS), '2026-11-14');
});

test('a reminder on a Monday moves to Saturday', () => {
  assert.equal(nextReminderDate('2026-11-23', SETTINGS), '2026-11-14');
});

test('a reminder on a holiday moves earlier, also over a second day off', () => {
  assert.equal(nextReminderDate('2026-11-24', { weeklyDaysOff: [0, 1], holidays: ['2026-11-17'] }), '2026-11-14');
  assert.equal(nextReminderDate('2026-11-23', { weeklyDaysOff: [0, 1], holidays: ['2026-11-14'] }), '2026-11-13');
});

test('the weekly days off are a setting', () => {
  // Only Sunday is a day off: a Monday reminder stays.
  assert.equal(nextReminderDate('2026-11-23', { weeklyDaysOff: [0], holidays: [] }), '2026-11-16');
});

// The customer of these tests: expiry 24.11.2026, reminder 17.11.2026.
const DATES = { serviceDate: '2026-11-24', reminderDate: '2026-11-17' };

test('status: pending before the reminder day', () => {
  assert.equal(statusOf(customer(), DATES, '2026-11-16'), 'pending');
});

test('status: due from the reminder day to the expiry day: a missed day loses nothing', () => {
  for (const today of ['2026-11-17', '2026-11-18', '2026-11-24']) {
    assert.equal(statusOf(customer(), DATES, today), 'due', today);
  }
});

test('status: sent when an SMS went out in this cycle', () => {
  const c = customer({ smsSentAt: '2026-11-17T10:00:00' });
  assert.equal(statusOf(c, DATES, '2026-11-20'), 'sent');
  assert.equal(statusOf(c, DATES, '2026-11-24'), 'sent');
});

test('status: overdue from the day after the expiry day, with or without an SMS', () => {
  assert.equal(statusOf(customer(), DATES, '2026-11-25'), 'overdue');
  assert.equal(statusOf(customer({ smsSentAt: '2026-11-17T10:00:00' }), DATES, '2026-11-25'), 'overdue');
});

test('an overdue customer stays overdue until the staff type a new inspection date', () => {
  const c = customer();
  for (const today of ['2026-11-25', '2026-12-30', '2027-03-01']) {
    assert.equal(withComputed(c, SETTINGS, today).status, 'overdue');
  }
  // The customer came on 28.11.2026: the next expiry is one year later.
  const next = withComputed(startNewCycle(c, '2026-11-28'), SETTINGS, '2026-11-28');
  assert.equal(next.status, 'pending');
  assert.equal(next.nextServiceDate, '2027-11-28');
});

test('a new date typed in Excel makes the old SMS mark empty', () => {
  // The SMS of 2026 stays in the file. The staff typed the new inspection date.
  const c = customer({ lastServiceDate: '2026-11-27', smsSentAt: '2026-11-17T10:00:00' });
  assert.equal(sentInThisCycle(c), false);
  const view = withComputed(c, SETTINGS, '2026-12-01');
  assert.equal(view.status, 'pending');
  assert.equal(view.smsSentAt, null);
  assert.equal(view.nextServiceDate, '2027-11-27');
});

test('an SMS from the day of the inspection is for the old cycle', () => {
  const c = customer({ lastServiceDate: '2026-11-17', smsSentAt: '2026-11-17T09:00:00' });
  assert.equal(sentInThisCycle(c), false);
});

test('a send changes only the SMS mark', () => {
  const before = customer();
  const after = markSent(before, '2026-11-17T10:00:00');
  assert.deepEqual(after, { ...before, smsSentAt: '2026-11-17T10:00:00' });
  assert.equal(after.lastServiceDate, before.lastServiceDate);
});

test('a new inspection date clears the SMS mark and moves the dates one year', () => {
  const sent = customer({ smsSentAt: '2026-11-17T10:00:00' });
  const next = withComputed(startNewCycle(sent, '2026-11-24'), SETTINGS, '2026-11-24');
  assert.equal(next.smsSentAt, null);
  assert.equal(next.nextServiceDate, '2027-11-24');
  assert.equal(next.nextReminderDate, '2027-11-17');
  assert.equal(next.status, 'pending');
});

// The staff do not use "disabled" (2026-11-15). A value from old data has no effect.
test('an old `disabled` value changes no status and blocks no send', () => {
  const old = customer({ disabled: true });
  assert.equal(statusOf(old, DATES, '2026-11-18'), 'due');
  assert.equal(sendBlock(old, '2026-11-18'), null);
});

test('one SMS for each cycle: a second send is refused', () => {
  const sent = customer({ smsSentAt: '2026-11-17T10:00:00' });
  assert.equal(sendBlock(sent, '2026-11-18'), 'ALREADY_SENT');
  assert.equal(sendBlock(customer(), '2026-11-18'), null);
});

test('a send is possible before the reminder day and on the expiry day, not after it', () => {
  assert.equal(sendBlock(customer(), '2026-10-01'), null);
  assert.equal(sendBlock(customer(), '2026-11-24'), null);
  assert.equal(sendBlock(customer(), '2026-11-25'), 'EXPIRED');
  assert.equal(sendBlock(customer({ smsSentAt: '2026-11-17T10:00:00' }), '2026-11-25'), 'EXPIRED');
});

test('a new phone number clears the SMS mark, so one more send is possible', () => {
  const sent = customer({ smsSentAt: '2026-11-17T10:00:00' });
  const next = startNewSend({ ...sent, phone: '+359880000002' });
  assert.equal(next.smsSentAt, null);
  assert.equal(next.lastServiceDate, sent.lastServiceDate);
  assert.equal(sendBlock(next, '2026-11-18'), null);
});

// ─── Vehicle type and phone call (specs D33, D34) ────────────────────────────

test('a bus has 6 months to the next inspection; a car and a jeep have 1 year', () => {
  assert.equal(nextServiceDate('2026-04-13', 'bus'), '2026-10-13');
  assert.equal(nextServiceDate('2026-04-13', 'car'), '2027-04-13');
  assert.equal(nextServiceDate('2026-04-13', 'jeep'), '2027-04-13');
  // Electric: 1 year until the staff give the rule (specs O8).
  assert.equal(nextServiceDate('2026-04-13', 'electric'), '2027-04-13');
  // An old row with no type is a car.
  assert.equal(nextServiceDate('2026-04-13'), '2027-04-13');
  const bus = withComputed(customer({ vehicleType: 'bus', lastServiceDate: '2026-05-24' }), SETTINGS, '2026-11-18');
  assert.equal(bus.nextServiceDate, '2026-11-24');
  assert.equal(bus.status, 'due');
});

// ─── Inspection times of "Настройки" (specs D37) ─────────────────────────────

const BUS_LAW = { inspectionRules: { bus: [{ from: null, months: 6 }, { from: '2027-01-01', months: 12 }] } };

test('truck and tractor are types: 12 months by default', () => {
  assert.equal(nextServiceDate('2026-04-13', 'truck'), '2027-04-13');
  assert.equal(nextServiceDate('2026-04-13', 'tractor'), '2027-04-13');
});

test('the first rule of "Настройки" wins over the default, for each type', () => {
  const own = { inspectionRules: {
    bus: [{ from: null, months: 12 }], electric: [{ from: null, months: 24 }],
    truck: [{ from: null, months: 6 }], tractor: [{ from: null, months: 36 }],
  } };
  assert.equal(nextServiceDate('2026-04-13', 'bus', own), '2027-04-13');
  assert.equal(nextServiceDate('2026-04-13', 'electric', own), '2028-04-13');
  assert.equal(nextServiceDate('2026-04-13', 'truck', own), '2026-10-13');
  assert.equal(nextServiceDate('2026-04-13', 'tractor', own), '2029-04-13');
  // An unknown type counts as a car, with the car's rule.
  assert.equal(nextServiceDate('2026-04-13', 'boat', { inspectionRules: { car: [{ from: null, months: 6 }] } }), '2026-10-13');
});

test('a new law counts only for the inspections on its date or later', () => {
  // The owner's example: 6 → 12 months for a bus from 01.01.2027.
  assert.equal(nextServiceDate('2026-12-10', 'bus', BUS_LAW), '2027-06-10');   // before: old rule
  assert.equal(nextServiceDate('2026-12-31', 'bus', BUS_LAW), '2027-06-30');
  assert.equal(nextServiceDate('2027-01-01', 'bus', BUS_LAW), '2028-01-01');   // on the day: new rule
  assert.equal(nextServiceDate('2027-03-05', 'bus', BUS_LAW), '2028-03-05');
  // Other types do not change.
  assert.equal(nextServiceDate('2027-03-05', 'car', BUS_LAW), '2028-03-05');
});

test('two laws: each inspection takes the last law that started on or before it', () => {
  const two = { inspectionRules: { truck: [
    { from: '2028-01-01', months: 24 }, { from: null, months: 12 }, { from: '2027-01-01', months: 6 },
  ] } };
  assert.equal(inspectionMonths('truck', '2026-06-01', two), 12);
  assert.equal(inspectionMonths('truck', '2027-06-01', two), 6);
  assert.equal(inspectionMonths('truck', '2028-06-01', two), 24);
});

test('a bad month value or a bad rule is left out', () => {
  for (const bad of [0, 61, 6.5, '12', null, undefined]) {
    assert.equal(inspectionMonths('bus', '2027-03-05', { inspectionRules: { bus: [{ from: null, months: bad }] } }), 6, String(bad));
  }
  assert.equal(inspectionMonths('bus', '2027-03-05', { inspectionRules: { bus: [null, { from: 5, months: 12 }] } }), 6);
  assert.equal(inspectionMonths('bus', '2027-03-05', {}), 6);
});

test('a new vehicle: the first inspection 36 months after the registration, for every type', () => {
  assert.equal(nextServiceDate('2026-04-13', 'car', {}, true), '2029-04-13');
  assert.equal(nextServiceDate('2026-04-13', 'bus', {}, true), '2029-04-13');
  const c = withComputed(customer({ isNew: true, lastServiceDate: '2026-04-13' }), SETTINGS, '2026-11-18');
  assert.equal(c.nextServiceDate, '2029-04-13');
  // After the first inspection the vehicle is not new: the months of its type.
  const after = withComputed(customer({ isNew: false, lastServiceDate: '2029-04-10' }), SETTINGS, '2029-04-10');
  assert.equal(after.nextServiceDate, '2030-04-10');
  // "Нов" has its own rules and laws in "Настройки".
  const law = { inspectionRules: { new: [{ from: null, months: 36 }, { from: '2027-01-01', months: 48 }] } };
  assert.equal(nextServiceDate('2026-12-31', 'car', law, true), '2029-12-31');
  assert.equal(nextServiceDate('2027-01-01', 'car', law, true), '2031-01-01');
  assert.equal(sendBlock(customer({ isNew: true, lastServiceDate: '2024-01-01' }), '2026-11-18', SETTINGS), null);
});

test('the reminder days of "Настройки": N days before, moved to a work day', () => {
  // Expiry Tuesday 24.11.2026: 10 days before is Saturday 14.11 (a work day).
  assert.equal(nextReminderDate('2026-11-24', { ...SETTINGS, reminderDaysBefore: 10 }), '2026-11-14');
  // 8 days before is Monday 16.11 (a day off) → Saturday 14.11.
  assert.equal(nextReminderDate('2026-11-24', { ...SETTINGS, reminderDaysBefore: 8 }), '2026-11-14');
  // A bad value is 7.
  assert.equal(reminderDaysBefore({ reminderDaysBefore: 0 }), 7);
  assert.equal(nextReminderDate('2026-11-24', { ...SETTINGS, reminderDaysBefore: 'x' }), '2026-11-17');
});

test('a new law does not move a saved bus: status and the send check stay', () => {
  // Inspected 24.05.2026 (before the law): expiry 24.11.2026, as before.
  const bus = customer({ vehicleType: 'bus', lastServiceDate: '2026-05-24' });
  const settings = { ...SETTINGS, ...BUS_LAW };
  assert.equal(withComputed(bus, settings, '2026-11-18').nextServiceDate, '2026-11-24');
  assert.equal(sendBlock(bus, '2026-11-25', settings), 'EXPIRED');
  assert.equal(callBlock({ ...bus, contactBy: 'call' }, '2026-11-25', settings), 'EXPIRED');
  // The next inspection, on 05.03.2027, gets the 12 months of the law.
  const next = withComputed(startNewCycle(bus, '2027-03-05'), settings, '2027-03-05');
  assert.equal(next.nextServiceDate, '2028-03-05');
  assert.equal(next.status, 'pending');
});

test('the first rule changed (a typo fixed): the send check follows it', () => {
  const bus = customer({ vehicleType: 'bus', lastServiceDate: '2026-05-24', smsSentAt: '2026-11-17T10:00:00' });
  const twelve = { ...SETTINGS, inspectionRules: { bus: [{ from: null, months: 12 }] } };
  assert.equal(sendBlock({ ...bus, smsSentAt: null }, '2026-11-25', twelve), null);
  const view = withComputed(bus, twelve, '2026-11-25');
  assert.equal(view.nextServiceDate, '2027-05-24');
  // The SMS mark of the cycle stays.
  assert.equal(view.smsSentAt, '2026-11-17T10:00:00');
  assert.equal(view.status, 'sent');
});

test('withComputed gives the defaults to an old row: car, SMS, no call', () => {
  const c = withComputed(customer(), SETTINGS, '2026-11-18');
  assert.equal(c.vehicleType, 'car');
  assert.equal(c.contactBy, 'sms');
  assert.equal(c.calledAt, null);
});

test('a call of this cycle gives "sent"; a call of the old cycle does not count', () => {
  const called = customer({ contactBy: 'call', calledAt: '2026-11-18T09:00:00' });
  assert.equal(sentInThisCycle(called), true);
  assert.equal(withComputed(called, SETTINGS, '2026-11-18').status, 'sent');
  const old = customer({ contactBy: 'call', calledAt: '2025-11-24T09:00:00' });
  assert.equal(sentInThisCycle(old), false);
  assert.equal(withComputed(old, SETTINGS, '2026-11-18').calledAt, null);
});

test('an SMS to a call customer and a call mark for an SMS customer are refused', () => {
  const caller = customer({ contactBy: 'call' });
  assert.equal(sendBlock(caller, '2026-11-18'), 'CALL_ONLY');
  assert.equal(callBlock(caller, '2026-11-18'), null);
  assert.equal(callBlock(customer(), '2026-11-18'), 'SMS_ONLY');
  assert.equal(callBlock(markCalled(caller, '2026-11-18T09:00:00'), '2026-11-19'), 'ALREADY_SENT');
  assert.equal(callBlock(caller, '2026-11-25'), 'EXPIRED');
  // The SMS of this cycle counts for a customer who now wants a call.
  assert.equal(callBlock({ ...caller, smsSentAt: '2026-11-17T10:00:00' }, '2026-11-18'), 'ALREADY_SENT');
});

test('a new inspection date and a new phone clear the call mark', () => {
  const called = customer({ contactBy: 'call', calledAt: '2026-11-18T09:00:00' });
  assert.equal(startNewCycle(called, '2026-11-20').calledAt, null);
  assert.equal(startNewSend(called).calledAt, null);
});
