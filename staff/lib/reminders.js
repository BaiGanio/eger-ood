// Status and due rules. Pure functions (specs section 5).
//
// The file stores only what the staff or the app enter: `lastServiceDate`,
// `vehicleType`, `contactBy`, `smsSentAt`, `calledAt`. All other values are computed here
// on each read, so they can never go out of step with the file.
// The store writes a copy of them into three grey columns for the staff to
// read (specs D31). Nothing reads that copy back.

import { addDays, addMonths, workDayOnOrBefore } from './dates.js';
import { officialDates } from './holidays.js';

// Days from the reminder to the expiry date. The default of a new file; the
// staff change it in "Настройки" (specs D37).
export const REMINDER_DAYS_BEFORE = 7;

// Months to the next inspection, by vehicle type (specs D33). The keys are
// the only vehicle types. These are the defaults of a new file: the staff
// add a rule with a start date in "Настройки" when the law changes, with no
// new app version (specs D37). Electric: see O8. Jeep: see O9.
export const INSPECTION_MONTHS = { car: 12, jeep: 12, bus: 6, electric: 12, truck: 12, tractor: 12 };
export const VEHICLE_TYPES = Object.keys(INSPECTION_MONTHS);
export const DEFAULT_VEHICLE = 'car';

// A new vehicle ("Нов"): months from the date in "Последен преглед" (the
// first registration) to the first inspection, for all types (owner,
// 2026-12-03: 3 years). It has its rules too: the key 'new' (specs D37).
export const NEW_VEHICLE = 'new';
export const NEW_VEHICLE_MONTHS = 36;
const RULE_DEFAULTS = { ...INSPECTION_MONTHS, [NEW_VEHICLE]: NEW_VEHICLE_MONTHS };
/** The keys of the inspection rules: the vehicle types and 'new'. */
export const RULE_KEYS = Object.keys(RULE_DEFAULTS);

// The limits of the two settings (specs D37). Whole numbers only.
export const MONTHS_MIN = 1;
export const MONTHS_MAX = 60;
export const REMINDER_DAYS_MIN = 1;
export const REMINDER_DAYS_MAX = 60;

// How the staff tell the customer (specs D34).
export const CONTACT_WAYS = ['sms', 'call'];
export const DEFAULT_CONTACT = 'sms';

/** A month count in the limits of "Настройки". */
export function isMonths(n) {
  return Number.isInteger(n) && n >= MONTHS_MIN && n <= MONTHS_MAX;
}

/** The rules of a new file: one rule for each type, with no start date. */
export function defaultInspectionRules() {
  return Object.fromEntries(RULE_KEYS.map(key => [key, [{ from: null, months: RULE_DEFAULTS[key] }]]));
}

/**
 * Months to the next inspection after an inspection on `inspectionDate`
 * (specs D37). `settings.inspectionRules[type]` is a list of
 * `{ from, months }`: `from` null is the first rule; a rule with a date is
 * a law that counts for the inspections on that day or later. So a new law
 * does not move the dates of the inspections before it. No valid rule: the
 * default of the type. An unknown type counts as a car. `vehicleType` 'new'
 * gives the months of a new vehicle to its first inspection.
 */
export function inspectionMonths(vehicleType, inspectionDate, settings = {}) {
  const type = Object.hasOwn(RULE_DEFAULTS, vehicleType) ? vehicleType : DEFAULT_VEHICLE;
  let months = RULE_DEFAULTS[type];
  let from = null;
  for (const rule of settings.inspectionRules?.[type] ?? []) {
    if (!isMonths(rule?.months)) continue;
    if (rule.from === null) {
      if (from === null) months = rule.months;
    } else if (typeof rule.from === 'string' && rule.from <= inspectionDate && (from === null || rule.from >= from)) {
      from = rule.from;
      months = rule.months;
    }
  }
  return months;
}

/** Days from the reminder to the expiry date (specs D37). */
export function reminderDaysBefore(settings = {}) {
  const own = settings.reminderDaysBefore;
  return Number.isInteger(own) && own >= REMINDER_DAYS_MIN && own <= REMINDER_DAYS_MAX ? own : REMINDER_DAYS_BEFORE;
}

/**
 * The legal expiry date. It never moves off a day off (specs D6, D33, D37).
 * `isNew`: a new vehicle; the date is its first registration, and the months
 * are those of "Нов" for every type.
 */
export function nextServiceDate(lastServiceDate, vehicleType = DEFAULT_VEHICLE, settings = {}, isNew = false) {
  const key = isNew === true ? NEW_VEHICLE : vehicleType;
  return addMonths(lastServiceDate, inspectionMonths(key, lastServiceDate, settings));
}

/**
 * All days off around a date: the staff's own days, the official days of the
 * law, and the days of the API check. The year before counts too, because a
 * reminder in early January can move back into December.
 */
export function daysOffNear(date, { holidays = [], officialHolidays = [] } = {}) {
  const year = Number(date.slice(0, 4));
  return [
    ...holidays,
    ...officialDates(year - 1, officialHolidays),
    ...officialDates(year, officialHolidays),
  ];
}

/** The day the staff send the SMS: N days before the expiry (7 by default), on a work day. */
export function nextReminderDate(serviceDate, settings = {}) {
  const start = addDays(serviceDate, -reminderDaysBefore(settings));
  return workDayOnOrBefore(start, settings.weeklyDaysOff ?? [], daysOffNear(start, settings));
}

/**
 * True when a saved moment (SMS or call) belongs to the present cycle.
 *
 * The staff can type a new inspection date directly in Excel. Then the old
 * mark stays in the file. A mark from the day of the inspection or before it
 * was for the old cycle, so it does not count.
 */
function inThisCycle(moment, customer) {
  return Boolean(moment) && moment.slice(0, 10) > customer.lastServiceDate;
}

/** True when the customer got an SMS or a call in the present cycle. */
export function sentInThisCycle(customer) {
  return inThisCycle(customer.smsSentAt, customer) || inThisCycle(customer.calledAt, customer);
}

/**
 * `overdue` → `sent` → `due` → `pending`. The order is the rule.
 *
 * `overdue`: the expiry date is past and the staff typed no new inspection.
 * It wins over `sent`: the staff must see who did not come.
 * `due`: the SMS is necessary now. It stays from the reminder day to the
 * expiry day, so a missed day loses nothing.
 */
export function statusOf(customer, { serviceDate, reminderDate }, today) {
  if (serviceDate < today) return 'overdue';
  if (sentInThisCycle(customer)) return 'sent';
  if (reminderDate <= today) return 'due';
  return 'pending';
}

/** The customer with the computed values, as the dashboard gets it. */
export function withComputed(customer, settings, today) {
  const serviceDate = nextServiceDate(customer.lastServiceDate, customer.vehicleType, settings, customer.isNew);
  const reminderDate = nextReminderDate(serviceDate, settings);
  return {
    ...customer,
    vehicleType: customer.vehicleType ?? DEFAULT_VEHICLE,
    contactBy: customer.contactBy ?? DEFAULT_CONTACT,
    // "Нов": the first inspection after the months of "Нов" (specs D37).
    isNew: customer.isNew ?? false,
    smsSentAt: inThisCycle(customer.smsSentAt, customer) ? customer.smsSentAt : null,
    calledAt: inThisCycle(customer.calledAt, customer) ? customer.calledAt : null,
    nextServiceDate: serviceDate,
    nextReminderDate: reminderDate,
    status: statusOf(customer, { serviceDate, reminderDate }, today),
  };
}

/** A new inspection date starts the next year: no SMS went out for it yet. */
export function startNewCycle(customer, inspectionDate) {
  return { ...customer, lastServiceDate: inspectionDate, smsSentAt: null, calledAt: null };
}

/** A send changes only the SMS mark. The inspection date stays. */
export function markSent(customer, sentAt) {
  return { ...customer, smsSentAt: sentAt };
}

/** A call changes only the call mark (specs D34). */
export function markCalled(customer, calledAt) {
  return { ...customer, calledAt };
}

/** A new phone number: the SMS or the call went to the wrong one. The staff can tell again. */
export function startNewSend(customer) {
  return { ...customer, smsSentAt: null, calledAt: null };
}

// The checks that an SMS and a call share: one for each cycle, none after
// the expiry date (specs D21, D34).
// `settings`: the months of "Настройки" (specs D37).
function cycleBlock(customer, today, settings) {
  if (nextServiceDate(customer.lastServiceDate, customer.vehicleType, settings, customer.isNew) < today) return 'EXPIRED';
  if (sentInThisCycle(customer)) return 'ALREADY_SENT';
  return null;
}

/**
 * Why a send must not go out: 'EXPIRED', 'ALREADY_SENT', 'CALL_ONLY' (the
 * customer wants a call), or null (send it).
 */
export function sendBlock(customer, today, settings = {}) {
  if ((customer.contactBy ?? DEFAULT_CONTACT) === 'call') return 'CALL_ONLY';
  return cycleBlock(customer, today, settings);
}

/** Why a call mark must not be saved: 'SMS_ONLY', 'EXPIRED', 'ALREADY_SENT', or null. */
export function callBlock(customer, today, settings = {}) {
  if ((customer.contactBy ?? DEFAULT_CONTACT) !== 'call') return 'SMS_ONLY';
  return cycleBlock(customer, today, settings);
}
