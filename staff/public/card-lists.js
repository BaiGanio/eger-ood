// The lists behind the cards "За известяване", "Известени",
// "Очаквани за преглед" and "Просрочени" (specs D22).
// Shared by the browser and the tests.
//
// Each card has a period. The card shows the count for that period, and a
// click on the card shows the same customers in the table (staff requests,
// 2026-11-15). A period is a number of calendar days: "1 месец" = 30.
// All dates are "YYYY-MM-DD" text, so a text compare is a date compare.

/** "За известяване" (SMS or call, specs D34): days after today. 0 = today only. */
export const SEND_PERIODS = [0, 7, 10, 30];

/**
 * The vehicle filter over the table (specs D36). `type` = '' (all) or a
 * vehicle key; `onlyNew` = only the customers with "Нов". A customer with no
 * type is a car (specs D33).
 */
export function matchesVehicle(customer, type, onlyNew) {
  const own = customer.vehicleType || 'car';
  return (!type || own === type) && (!onlyNew || customer.isNew === true);
}

/** "Известени" (SMS and calls): days before today. 0 = today only. */
export const SENT_PERIODS = [0, 7, 10, 30, 90, 180, 270, 365];

/** "Очаквани за преглед": days after today. 0 = today only. */
export const COMING_PERIODS = [0, 7, 10, 30];

/** "Просрочени": days before today. The default is the last week. */
export const OVERDUE_PERIODS = [7, 10, 30, 90, 180, 270, 365];

/**
 * The send list up to the day `untilDate`: the SMS of today, plus the
 * "Очаква" customers whose reminder day comes by then. The staff send in
 * advance before a holiday. The reminder date counts, because that is the
 * day the SMS must go out.
 */
export function inSendList(customer, untilDate) {
  if (customer.status === 'due') return true;
  return customer.status === 'pending' && customer.nextReminderDate <= untilDate;
}

/** When the customer was told in this cycle: the SMS or the call (specs D34). Or null. */
export function notifiedAt(customer) {
  return customer.smsSentAt || customer.calledAt || null;
}

/**
 * The customers who got the SMS or the call on `sinceDate` or later. The
 * status does not count: a customer who was told stays told, also when he
 * is now "Просрочен". The engine gives the marks only for the present cycle.
 */
export function inSentList(customer, sinceDate) {
  const at = notifiedAt(customer);
  return Boolean(at) && at.slice(0, 10) >= sinceDate;
}

/**
 * The customers who got the SMS of this cycle and whose expiry date is from
 * `today` to `untilDate`: the staff wait for them. A customer with no SMS
 * ("За днес", "Очаква") did not hear from us, so the staff do not wait for
 * him (staff requests, 2026-11-15). "Изпратен" = SMS of this cycle and the
 * expiry date is not past (lib/reminders.js, statusOf).
 */
export function inComingList(customer, today, untilDate) {
  return customer.status === 'sent' &&
    customer.nextServiceDate >= today && customer.nextServiceDate <= untilDate;
}

/** The overdue customers whose expiry date is on or after `sinceDate`. */
export function inOverdueList(customer, sinceDate) {
  return customer.status === 'overdue' && customer.nextServiceDate >= sinceDate;
}
