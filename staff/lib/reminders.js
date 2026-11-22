// Status and due rules. Pure functions (specs section 5).
//
// The file stores only what the staff or the app enter: `lastServiceDate`,
// `vehicleType`, `contactBy`, `smsSentAt`, `calledAt`. All other values are computed here
// on each read, so they can never go out of step with the file.
// The store writes a copy of them into three grey columns for the staff to
// read (specs D31). Nothing reads that copy back.

import { addDays, addMonths, workDayOnOrBefore } from './dates.js';
import { officialDates } from './holidays.js';

export const REMINDER_DAYS_BEFORE = 7;

// Months to the next inspection, by vehicle type (specs D33). The keys are
// the only vehicle types. No tractor: the service does not work on them.
// Electric: 12 until the staff give the rule (specs O8). Jeep: kept until
// the staff confirm it (specs O9).
export const INSPECTION_MONTHS = { car: 12, jeep: 12, bus: 6, electric: 12 };
export const DEFAULT_VEHICLE = 'car';

// How the staff tell the customer (specs D34).
export const CONTACT_WAYS = ['sms', 'call'];
export const DEFAULT_CONTACT = 'sms';

/** The legal expiry date. It never moves off a day off (specs D6, D33). */
export function nextServiceDate(lastServiceDate, vehicleType = DEFAULT_VEHICLE) {
  const months = INSPECTION_MONTHS[vehicleType] ?? INSPECTION_MONTHS[DEFAULT_VEHICLE];
  return addMonths(lastServiceDate, months);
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

/** The day the staff send the SMS: 7 days before the expiry, on a work day. */
export function nextReminderDate(serviceDate, settings = {}) {
  const start = addDays(serviceDate, -REMINDER_DAYS_BEFORE);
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
  const serviceDate = nextServiceDate(customer.lastServiceDate, customer.vehicleType);
  const reminderDate = nextReminderDate(serviceDate, settings);
  return {
    ...customer,
    vehicleType: customer.vehicleType ?? DEFAULT_VEHICLE,
    contactBy: customer.contactBy ?? DEFAULT_CONTACT,
    // "Нов" has no effect yet: the 3-year rule of a new car comes later (specs D33).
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
function cycleBlock(customer, today) {
  if (nextServiceDate(customer.lastServiceDate, customer.vehicleType) < today) return 'EXPIRED';
  if (sentInThisCycle(customer)) return 'ALREADY_SENT';
  return null;
}

/**
 * Why a send must not go out: 'EXPIRED', 'ALREADY_SENT', 'CALL_ONLY' (the
 * customer wants a call), or null (send it).
 */
export function sendBlock(customer, today) {
  if ((customer.contactBy ?? DEFAULT_CONTACT) === 'call') return 'CALL_ONLY';
  return cycleBlock(customer, today);
}

/** Why a call mark must not be saved: 'SMS_ONLY', 'EXPIRED', 'ALREADY_SENT', or null. */
export function callBlock(customer, today) {
  if ((customer.contactBy ?? DEFAULT_CONTACT) !== 'call') return 'SMS_ONLY';
  return cycleBlock(customer, today);
}
