import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_NAME_MAX, RULES_MAX, checkCustomer, checkHolidays, checkInspectionSettings, checkTemplate, plateKey, samePlateCustomer, TEMPLATE_MAX,
} from '../lib/validate.js';
import { unknownTemplateNames } from '../public/sms-text.js';

const TODAY = '2026-11-15';

const good = (extra = {}) => ({
  name: 'Test Client', phone: '+359880000001', address: '',
  carModel: 'Test Model', carPlate: 'PB0001TT', lastServiceDate: '2026-11-01',
  ...extra,
});

test('a good customer passes, with clean phone and plate', () => {
  const { value, error } = checkCustomer(
    good({ name: '  Test Client ', phone: '+359 88-000 0001', carPlate: 'pb 0001 tt' }), { today: TODAY });
  assert.equal(error, undefined);
  assert.equal(value.name, 'Test Client');
  assert.equal(value.phone, '+359880000001');
  assert.equal(value.carPlate, 'PB0001TT');
});

test('fields that are not on the list are ignored', () => {
  const { value } = checkCustomer(
    good({ id: 'x', smsSentAt: '2000-01-01', disabled: true, status: 'sent' }), { today: TODAY });
  assert.deepEqual(Object.keys(value).sort(),
    ['address', 'carModel', 'carPlate', 'contactBy', 'isNew', 'lastServiceDate', 'name', 'phone', 'vehicleType']);
});

test('a bad phone gives a Bulgarian message', () => {
  for (const phone of ['0880000001', '+0880000001', '+35988', '+359880000001x', '359880000001']) {
    const { error } = checkCustomer(good({ phone }), { today: TODAY });
    assert.match(error, /Телефонът/, phone);
  }
});

test('a missing field, a wrong type and a long text are refused', () => {
  assert.ok(checkCustomer(good({ name: '  ' }), { today: TODAY }).error);
  assert.ok(checkCustomer(good({ name: { a: 1 } }), { today: TODAY }).error);
  assert.ok(checkCustomer(good({ name: 'a'.repeat(101) }), { today: TODAY }).error);
  assert.ok(checkCustomer(null, { today: TODAY }).error);
  assert.ok(checkCustomer([], { today: TODAY }).error);
});

test('the inspection date must be real and not in the future', () => {
  assert.ok(checkCustomer(good({ lastServiceDate: '2026-02-30' }), { today: TODAY }).error);
  assert.ok(checkCustomer(good({ lastServiceDate: '15.11.2026' }), { today: TODAY }).error);
  assert.match(checkCustomer(good({ lastServiceDate: '2026-11-16' }), { today: TODAY }).error, /бъдещето/);
  assert.equal(checkCustomer(good({ lastServiceDate: TODAY }), { today: TODAY }).error, undefined);
});

test('an edit keeps the saved value of a field that the body does not have', () => {
  const existing = { ...good(), id: 'c001', smsSentAt: null };
  const { value } = checkCustomer({ name: 'New Name' }, { existing, today: TODAY });
  assert.equal(value.name, 'New Name');
  assert.equal(value.phone, existing.phone);
  assert.equal(value.lastServiceDate, existing.lastServiceDate);
});

test('an edit can keep a future date that is already in the file, but cannot set one', () => {
  const existing = { ...good({ lastServiceDate: '2027-12-29' }), id: 'c001' };
  assert.equal(checkCustomer({ name: 'New Name' }, { existing, today: TODAY }).error, undefined);
  assert.ok(checkCustomer({ lastServiceDate: '2027-12-30' }, { existing, today: TODAY }).error);
});

test('holidays: real dates only, no doubles, in order', () => {
  assert.deepEqual(checkHolidays(['2026-12-25', '2026-03-03', '2026-12-25']).value,
    ['2026-03-03', '2026-12-25']);
  assert.ok(checkHolidays(['2026-02-30']).error);
  assert.ok(checkHolidays(['<script>']).error);
  assert.ok(checkHolidays([20261225]).error);
  assert.ok(checkHolidays('2026-12-25').error);
  assert.ok(checkHolidays(undefined).error);
});

test('template: not empty, not too long, unknown names are a warning', () => {
  assert.ok(checkTemplate({ template: '   ' }).error);
  assert.ok(checkTemplate({ template: 42 }).error);
  assert.ok(checkTemplate({ template: 'a'.repeat(TEMPLATE_MAX + 1) }).error);
  assert.equal(checkTemplate({ template: 'a'.repeat(TEMPLATE_MAX) }).error, undefined);

  const result = checkTemplate({ template: 'Hi {{име}} {{name}} {{имее}} {{plate}} {{plate}}', pricePerSegment: 0.2 });
  assert.equal(result.error, undefined);
  assert.deepEqual(result.unknownNames, ['имее', 'plate']);
  assert.equal(result.value.pricePerSegment, 0.2);
});

// specs D37: the inspection times of "Настройки".
const firstRules = (extra = {}) => Object.fromEntries(
  Object.entries({ car: 12, jeep: 12, bus: 6, electric: 12, truck: 12, tractor: 12, new: 36 })
    .map(([type, months]) => [type, [{ from: null, months }, ...(extra[type] ?? [])]]));

test('inspection settings: a first rule for each type, laws with a date, sorted', () => {
  const body = { inspectionRules: firstRules({ bus: [{ from: '2028-01-01', months: 24 }, { from: '2027-01-01', months: 12 }] }), reminderDaysBefore: 10 };
  const ok = checkInspectionSettings(body);
  assert.equal(ok.error, undefined);
  assert.deepEqual(ok.value.inspectionRules.bus.map(r => r.from), [null, '2027-01-01', '2028-01-01']);
  assert.equal(ok.value.reminderDaysBefore, 10);
  // An unknown type is dropped; a missing one is an error.
  assert.equal(checkInspectionSettings({ inspectionRules: { ...firstRules(), boat: [{ from: null, months: 3 }] }, reminderDaysBefore: 7 }).value.inspectionRules.boat, undefined);
  const { tractor, ...noTractor } = firstRules();
  assert.ok(checkInspectionSettings({ inspectionRules: noTractor, reminderDaysBefore: 7 }).error);
});

test('inspection settings: bad months, dates and days are refused', () => {
  const check = (extra, days = 7) => checkInspectionSettings({ inspectionRules: firstRules(extra), reminderDaysBefore: days });
  for (const bad of [0, 61, 6.5, '12', null]) {
    assert.ok(check({ bus: [{ from: '2027-01-01', months: bad }] }).error, String(bad));
  }
  assert.match(check({ bus: [{ from: null, months: 12 }] }).error, /Невалидна/);            // two first rules
  assert.match(check({ bus: [{ from: '', months: 12 }] }).error, /от коя дата/);           // no date
  assert.match(check({ bus: [{ from: '2027-02-31', months: 12 }] }).error, /от коя дата/); // no such day
  assert.match(check({ bus: [{ from: '2027-01-01', months: 12 }, { from: '2027-01-01', months: 24 }] }).error, /една и съща дата/);
  const many = Array.from({ length: RULES_MAX + 1 }, (_, i) => ({ from: `20${30 + i}-01-01`, months: 12 }));
  assert.ok(check({ bus: many }).error);
  for (const bad of [0, 61, 1.5, '7']) assert.ok(check({}, bad).error, String(bad));
  assert.ok(checkInspectionSettings({ inspectionRules: firstRules() }).error);   // no days
  assert.equal(check({}, 1).error, undefined);
  assert.equal(check({}, 60).error, undefined);
  assert.ok(checkInspectionSettings(null).error);
  assert.ok(checkInspectionSettings({ reminderDaysBefore: 7 }).error);
  const { bus, ...rest } = firstRules();
  assert.ok(checkInspectionSettings({ inspectionRules: { ...rest, bus: [{ from: '2027-01-01', months: 12 }] }, reminderDaysBefore: 7 }).error);
});

test('template: the shop name is trimmed and checked (specs D35)', () => {
  assert.equal(checkTemplate({ template: 'Hi' }).value.businessName, undefined);
  assert.equal(checkTemplate({ template: 'Hi', businessName: '  Сервиз  ' }).value.businessName, 'Сервиз');
  assert.equal(checkTemplate({ template: 'Hi', businessName: '' }).value.businessName, '');
  assert.ok(checkTemplate({ template: 'Hi', businessName: 'a'.repeat(BUSINESS_NAME_MAX + 1) }).error);
  assert.ok(checkTemplate({ template: 'Hi', businessName: 'a\nb' }).error);
  assert.ok(checkTemplate({ template: 'Hi', businessName: 42 }).error);
});

test('template: a price that is not valid changes nothing', () => {
  for (const pricePerSegment of [-1, '0.2', NaN, 1000, undefined]) {
    assert.equal(checkTemplate({ template: 'Hi', pricePerSegment }).value.pricePerSegment, null);
  }
});

test('unknownTemplateNames: all known names give an empty list', () => {
  assert.deepEqual(unknownTemplateNames('{{име}} {{модел}} {{номер}} {{регистрационен-номер}} {{вид-превозно-средство}} {{дата}} {{телефон}} {{carPlate}}'), []);
});

// ─── One plate = one row (specs D28) ─────────────────────────────────────────

test('plateKey: spaces, small letters and Cyrillic twins give the same key', () => {
  assert.equal(plateKey('pb 1234 ab'), 'PB1234AB');
  assert.equal(plateKey('РВ1234АВ'), 'PB1234AB');   // all Cyrillic
  assert.equal(plateKey('рв1234ав'), 'PB1234AB');
  assert.equal(plateKey('СА0001ХН'), 'CA0001XH');
  assert.notEqual(plateKey('PB1234AB'), plateKey('PB1234AC'));
});

test('samePlateCustomer: finds the twin, not the row in edit', () => {
  const saved = [{ id: 'c001', carPlate: 'PB0001TT' }, { id: 'c002', carPlate: 'PB0002TT' }];
  assert.equal(samePlateCustomer(saved, 'рв 0001 тт').id, 'c001');
  assert.equal(samePlateCustomer(saved, 'PB0001TT', 'c001'), null);
  assert.equal(samePlateCustomer(saved, 'PB0003TT'), null);
});

test('checkCustomer: a plate of a saved customer is refused', () => {
  const customers = [{ id: 'c001', name: 'Test Client', carPlate: 'PB0001TT' }];
  const taken = checkCustomer(good(), { today: TODAY, customers });
  assert.match(taken.error, /Вече има клиент с рег\. номер PB0001TT: Test Client/);
  // The same row in edit keeps its plate.
  const own = checkCustomer(good(), { existing: { id: 'c001', ...good() }, today: TODAY, customers });
  assert.equal(own.error, undefined);
});

test('vehicle type and contact way: the list only; a new customer gets car and SMS', () => {
  const fresh = checkCustomer(good(), { today: TODAY });
  assert.equal(fresh.value.vehicleType, 'car');
  assert.equal(fresh.value.contactBy, 'sms');
  const bus = checkCustomer(good({ vehicleType: 'bus', contactBy: 'call' }), { today: TODAY });
  assert.equal(bus.value.vehicleType, 'bus');
  assert.equal(bus.value.contactBy, 'call');
  assert.ok(checkCustomer(good({ vehicleType: 'boat' }), { today: TODAY }).error);
  // specs D37: truck and tractor are types now.
  assert.equal(checkCustomer(good({ vehicleType: 'truck' }), { today: TODAY }).value.vehicleType, 'truck');
  assert.equal(checkCustomer(good({ vehicleType: 'tractor' }), { today: TODAY }).value.vehicleType, 'tractor');
  assert.ok(checkCustomer(good({ contactBy: 'mail' }), { today: TODAY }).error);
  assert.equal(checkCustomer(good({ vehicleType: 'electric' }), { today: TODAY }).value.vehicleType, 'electric');
  assert.equal(fresh.value.isNew, false);
  assert.equal(checkCustomer(good({ isNew: true }), { today: TODAY }).value.isNew, true);
  assert.ok(checkCustomer(good({ isNew: 'да' }), { today: TODAY }).error);
  // An edit with no such fields keeps the saved values.
  const existing = { id: 'c1', ...good(), vehicleType: 'bus', contactBy: 'call' };
  const edit = checkCustomer({ name: 'New' }, { existing, today: TODAY });
  assert.equal(edit.value.vehicleType, 'bus');
  assert.equal(checkCustomer(good({ vehicleType: 'jeep' }), { today: TODAY }).value.vehicleType, 'jeep');
  assert.equal(edit.value.contactBy, 'call');
});
