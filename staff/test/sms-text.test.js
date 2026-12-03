// Template fill and plate format (public/sms-text.js). Shared by engine and browser.

import test from 'node:test';
import assert from 'node:assert/strict';
import { fillTemplate, measureSms, normalizePlate } from '../public/sms-text.js';
import { DEFAULT_TEMPLATE } from '../lib/store.js';

const customer = {
  name: 'Иван Петров', carModel: 'VW Golf 7', carPlate: 'PB1234AB',
  nextServiceDate: '2026-11-24', phone: '+359881234567',
};

test('the Bulgarian template names fill', () => {
  assert.equal(
    fillTemplate('{{име}}|{{модел}}|{{номер}}|{{дата}}|{{телефон}}', customer),
    'Иван Петров|VW Golf 7|PB1234AB|24.11.2026|+359881234567');
});

test('{{вид-превозно-средство}} gives the type in small letters; unknown or empty gives nothing', () => {
  const t = '{{вид-превозно-средство}} {{модел}}';
  assert.equal(fillTemplate(t, { ...customer, vehicleType: 'bus', carModel: 'Mercedes-Benz Intouro' }), 'автобус Mercedes-Benz Intouro');
  assert.equal(fillTemplate(t, { ...customer, vehicleType: 'car' }), 'лек автомобил VW Golf 7');
  assert.equal(fillTemplate(t, { ...customer, vehicleType: 'toString' }), ' VW Golf 7');
  assert.equal(fillTemplate(t, customer), ' VW Golf 7');
});

test('the old English template names still fill', () => {
  assert.equal(
    fillTemplate('{{name}}|{{carModel}}|{{carPlate}}|{{serviceDate}}|{{phone}}', customer),
    'Иван Петров|VW Golf 7|PB1234AB|24.11.2026|+359881234567');
});

test('an unknown name, or a name of an object property, stays as it is', () => {
  assert.equal(fillTemplate('{{адрес}} {{toString}} {{ име }}', customer), '{{адрес}} {{toString}} {{ име }}');
});

test('a value with "{{…}}" in it is not filled a second time', () => {
  assert.equal(fillTemplate('{{име}}', { ...customer, name: '{{телефон}}' }), '{{телефон}}');
});

test('the default template uses the Bulgarian names and fills', () => {
  assert.match(DEFAULT_TEMPLATE, /{{регистрационен-номер}}/);
  assert.match(DEFAULT_TEMPLATE, /{{дата}}/);
  assert.equal(fillTemplate(DEFAULT_TEMPLATE, customer, 'Автосервиз Иванов'),
    'Автосервиз Иванов: ГТП на PB1234AB изтича 24.11.2026. Запазете час');
});

// specs D35: the plate name is {{регистрационен-номер}}; the old {{номер}} still fills.
test('{{регистрационен-номер}} and the old {{номер}} both give the plate', () => {
  assert.equal(fillTemplate('{{регистрационен-номер}}|{{номер}}', customer), 'PB1234AB|PB1234AB');
});

// specs D35: the shop name is a setting, not part of the code.
test('{{фирма}} is the shop name; empty when there is none', () => {
  assert.equal(fillTemplate('{{фирма}}', customer, 'Сервиз'), 'Сервиз');
  assert.equal(fillTemplate('{{фирма}}|{{номер}}', customer), '|PB1234AB');
  assert.equal(fillTemplate('{{фирма}}', customer, '{{дата}}'), '{{дата}}');
});

test('the default template with a 21-character shop name is one SMS', () => {
  const text = fillTemplate(DEFAULT_TEMPLATE, customer, 'А'.repeat(21));
  assert.equal(text.length, 70);
  assert.equal(measureSms(text).segments, 1);
});

test('normalizePlate removes all spaces and makes capitals', () => {
  assert.equal(normalizePlate('PB 1234 AB'), 'PB1234AB');
  assert.equal(normalizePlate(' pb  1234\tab '), 'PB1234AB');
  assert.equal(normalizePlate('PB1234AB'), 'PB1234AB');
  assert.equal(normalizePlate(null), '');
  assert.equal(normalizePlate(undefined), '');
});

test('an old row with spaces in the plate gives the plate with no spaces in the SMS', () => {
  assert.equal(fillTemplate('ГТП на {{номер}}', { ...customer, carPlate: 'pb 1234 ab' }), 'ГТП на PB1234AB');
});

// The warning under the counter names the count that the text went over.
test('measureSms: `over` is the count that the text passed', () => {
  const bg = n => 'я'.repeat(n);
  const en = n => 'a'.repeat(n);
  assert.equal(measureSms(bg(70)).over, null);
  assert.equal(measureSms(bg(71)).over, 70);
  assert.equal(measureSms(bg(134)).over, 70);
  assert.equal(measureSms(bg(135)).over, 134);
  assert.equal(measureSms(bg(135)).segments, 3);
  assert.equal(measureSms(bg(202)).over, 201);
  // Latin letters only: one SMS holds 160.
  assert.equal(measureSms(en(71)).over, null);
  assert.equal(measureSms(en(160)).over, null);
  assert.equal(measureSms(en(161)).over, 160);
  assert.equal(measureSms(en(307)).over, 306);
});
