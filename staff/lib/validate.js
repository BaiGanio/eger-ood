// Input checks. Pure functions (specs section 6).
//
// A request body is not trusted. Each function takes only the fields it knows
// and ignores all others. It returns `{ value }` or `{ error }`. The error is
// a Bulgarian text that the user can see.

import { isDateText } from './dates.js';
import { normalizePlate, unknownTemplateNames } from '../public/sms-text.js';
import {
  CONTACT_WAYS, DEFAULT_CONTACT, DEFAULT_VEHICLE, MONTHS_MAX, MONTHS_MIN, REMINDER_DAYS_MAX, REMINDER_DAYS_MIN,
  RULE_KEYS, VEHICLE_TYPES,
} from './reminders.js';

/** E.164 phone: "+", country code, 8 to 15 digits in all. */
export const PHONE = /^\+[1-9]\d{7,14}$/;

export const TEMPLATE_MAX = 500;
// More than any real list. It only stops a request that fills the file.
export const HOLIDAYS_MAX = 500;
const PRICE_MAX = 100;

// The only fields that a request can set, with the longest text for each.
const CUSTOMER_FIELDS = {
  name: 100, phone: 20, address: 200, carModel: 100, carPlate: 20, lastServiceDate: 10,
};

// A Bulgarian plate has only the 12 letters that look the same in both
// alphabets. The staff can type them on the Cyrillic keyboard. For the
// compare, a Cyrillic letter counts as its Latin twin.
const CYRILLIC_TWINS = {
  'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H',
  'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'У': 'Y', 'Х': 'X',
};

/** The form of a plate for a compare only. The saved plate stays as typed. */
export function plateKey(plate) {
  return normalizePlate(plate).replace(/[АВЕКМНОРСТУХ]/g, letter => CYRILLIC_TWINS[letter]);
}

/** The customer who has this plate, or null. `exceptId`: the row in edit. */
export function samePlateCustomer(customers, plate, exceptId = null) {
  const key = plateKey(plate);
  return customers.find(c => c.id !== exceptId && plateKey(c.carPlate) === key) ?? null;
}

// Fields with a fixed list of values (specs D33, D34): the list and the default.
const CHOICE_FIELDS = {
  vehicleType: { values: VEHICLE_TYPES, fallback: DEFAULT_VEHICLE },
  contactBy: { values: CONTACT_WAYS, fallback: DEFAULT_CONTACT },
};

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Check the customer fields of a request body.
 *
 * `existing` is the saved customer for an edit, null for a new customer. A
 * field that the body does not have keeps its saved value. `today` is
 * "YYYY-MM-DD". `customers` are the saved customers: one plate = one row
 * (specs D28).
 */
export function checkCustomer(body, { existing = null, today, customers = [] }) {
  if (!isObject(body)) return { error: 'Невалидна заявка.' };

  const value = {};
  for (const [field, max] of Object.entries(CUSTOMER_FIELDS)) {
    const given = Object.hasOwn(body, field) ? body[field] : existing?.[field] ?? '';
    if (typeof given !== 'string') return { error: 'Невалидна заявка.' };
    value[field] = given.trim();
    if (value[field].length > max) return { error: 'Текстът в някое от полетата е твърде дълъг.' };
  }

  for (const [field, { values, fallback }] of Object.entries(CHOICE_FIELDS)) {
    const given = Object.hasOwn(body, field) ? body[field] : existing?.[field] ?? fallback;
    if (!values.includes(given)) return { error: 'Невалидна заявка.' };
    value[field] = given;
  }

  // "Нов" (specs D33): yes or no.
  const isNew = Object.hasOwn(body, 'isNew') ? body.isNew : existing?.isNew ?? false;
  if (typeof isNew !== 'boolean') return { error: 'Невалидна заявка.' };
  value.isNew = isNew;

  // The same clean-up as for a row that comes from the Excel file.
  value.phone = value.phone.replace(/[\s-]/g, '');
  value.carPlate = normalizePlate(value.carPlate);

  if (!value.name || !value.phone || !value.carModel || !value.carPlate || !value.lastServiceDate) {
    return { error: 'Попълнете всички задължителни полета.' };
  }
  if (!PHONE.test(value.phone)) {
    return { error: 'Телефонът трябва да е във вида +359881234567.' };
  }
  if (!isDateText(value.lastServiceDate)) {
    return { error: 'Датата на последния преглед не е валидна.' };
  }
  // A date that is already in the file stays editable: the staff must be able
  // to correct the other fields of that row.
  const dateChanged = value.lastServiceDate !== existing?.lastServiceDate;
  if (dateChanged && value.lastServiceDate > today) {
    return { error: 'Датата на последния преглед не може да е в бъдещето.' };
  }
  const twin = samePlateCustomer(customers, value.carPlate, existing?.id ?? null);
  if (twin) {
    return {
      error: `Вече има клиент с рег. номер ${twin.carPlate}: ${twin.name}. ` +
        'Един автомобил се записва само един път.',
    };
  }
  return { value };
}

/** Check the holiday list. The value has no doubles and is in date order. */
export function checkHolidays(holidays) {
  if (!Array.isArray(holidays) || holidays.length > HOLIDAYS_MAX) {
    return { error: 'Списъкът с почивни дни не е валиден.' };
  }
  if (!holidays.every(isDateText)) {
    return { error: 'В списъка с почивни дни има невалидна дата.' };
  }
  return { value: [...new Set(holidays)].sort() };
}

/** Longest shop name (specs D35). A longer name makes the SMS too long. */
export const BUSINESS_NAME_MAX = 40;

/** The most rules of new laws for one vehicle type. Only a stop for a request that fills the file. */
export const RULES_MAX = 20;

/**
 * Check the inspection times of "Настройки" (specs D37). `inspectionRules`
 * has a list for each vehicle type: one rule with `from: null` (the first
 * rule) and the rules of new laws with a start date ("YYYY-MM-DD"), no two
 * on the same date. Months and days are whole numbers in their limits. The
 * value has only the known types, each list in date order.
 */
export function checkInspectionSettings(body) {
  if (!isObject(body) || !isObject(body.inspectionRules)) return { error: 'Невалидна заявка.' };
  const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const monthsError = `Месеците трябва да са цяло число от ${MONTHS_MIN} до ${MONTHS_MAX}.`;
  const inspectionRules = {};
  for (const type of RULE_KEYS) {
    const list = body.inspectionRules[type];
    if (!Array.isArray(list) || list.length === 0 || list.length > RULES_MAX + 1) return { error: 'Невалидна заявка.' };
    const rules = [];
    for (const rule of list) {
      if (!isObject(rule)) return { error: 'Невалидна заявка.' };
      if (!whole(rule.months, MONTHS_MIN, MONTHS_MAX)) return { error: monthsError, field: type };
      if (rule.from !== null && !isDateText(rule.from)) {
        return { error: 'Напишете от коя дата важи новият срок.', field: type };
      }
      if (rules.some(r => r.from === rule.from)) {
        return { error: rule.from === null ? 'Невалидна заявка.' : 'Два нови срока за един вид са от една и съща дата.', field: type };
      }
      rules.push({ from: rule.from, months: rule.months });
    }
    if (!rules.some(r => r.from === null)) return { error: 'Невалидна заявка.' };
    inspectionRules[type] = rules.sort((a, b) => (a.from ?? '').localeCompare(b.from ?? ''));
  }
  if (!whole(body.reminderDaysBefore, REMINDER_DAYS_MIN, REMINDER_DAYS_MAX)) {
    return { error: `Дните трябва да са цяло число от ${REMINDER_DAYS_MIN} до ${REMINDER_DAYS_MAX}.`, field: 'reminderDaysBefore' };
  }
  return { value: { inspectionRules, reminderDaysBefore: body.reminderDaysBefore } };
}

/**
 * Check the SMS template, the price and the shop name.
 * A missing `businessName` (undefined) changes nothing.
 * `unknownNames` are the `{{…}}` names that the app does not fill. They are a
 * warning, not an error: the text is saved.
 */
export function checkTemplate(body) {
  if (!isObject(body) || typeof body.template !== 'string' || !body.template.trim()) {
    return { error: 'Шаблонът е празен.' };
  }
  if (body.template.length > TEMPLATE_MAX) {
    return { error: `Шаблонът е твърде дълъг. Най-много ${TEMPLATE_MAX} знака.` };
  }
  let businessName;
  if (body.businessName !== undefined) {
    if (typeof body.businessName !== 'string' || /[\r\n]/.test(body.businessName)) {
      return { error: 'Името на фирмата не е валидно.' };
    }
    businessName = body.businessName.trim();
    if (businessName.length > BUSINESS_NAME_MAX) {
      return { error: `Името на фирмата е твърде дълго. Най-много ${BUSINESS_NAME_MAX} знака.` };
    }
  }
  const price = body.pricePerSegment;
  const priceOk = typeof price === 'number' && Number.isFinite(price) && price >= 0 && price <= PRICE_MAX;
  return {
    value: {
      template: body.template,
      // A price that is not valid changes nothing.
      pricePerSegment: priceOk ? price : null,
      businessName,
    },
    unknownNames: unknownTemplateNames(body.template),
  };
}
