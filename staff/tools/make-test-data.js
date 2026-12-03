// Makes клиенти.xlsx with invented test customers. Run it from staff/:
//
//   node tools/make-test-data.js            # stops if the file exists
//   node tools/make-test-data.js --force    # replaces the file
//
// The file goes to the data folder (see lib/paths.js). To keep it away from
// real data, give another folder:
//
//   EGER_DATA_DIR=./data node tools/make-test-data.js
//
// All names, phones and plates are invented. The dates of customers 6 to 12
// are relative to today, so the file is useful on any day.

import fs from 'fs/promises';
import { addDays, addMonths, addYears, localDateText, parseDateText, weekday } from '../lib/dates.js';
import { dataFile } from '../lib/paths.js';
import { DEFAULT_PRICE, DEFAULT_TEMPLATE, DEFAULT_WEEKLY_DAYS_OFF, readData, writeData } from '../lib/store.js';

const today = localDateText();
const thisYear = parseDateText(today).year;

/** The inspection date that expires on `expiry` (one year before it). */
const inspectedFor = expiry => addYears(expiry, -1);
/** The registration date of a new vehicle whose first inspection is on `expiry` (36 months, specs D37). */
const registeredFor = expiry => addMonths(expiry, -36);

/** First day on or after `from` that is the given weekday (0 = Sunday). */
function nextWeekday(from, day) {
  let date = from;
  // Skip 29 Feb: one year back and one year forward does not give it again.
  while (weekday(date) !== day || addYears(inspectedFor(date), 1) !== date) date = addDays(date, 1);
  return date;
}

function lastLeapDay() {
  for (let year = thisYear; ; year--) {
    const date = `${year}-02-29`;
    if (parseDateText(date) && date <= today) return date;
  }
}

const base = { address: '', smsSentAt: null };

const customers = [
  // 1–5: the five customers of the old customers.json, as they were.
  { ...base, id: 'c001', name: 'Иван Петров', phone: '+359881234567', address: 'ul. Vasil Levski 12, Plovdiv',
    carModel: 'VW Golf 7', carPlate: 'PB1234AB', lastServiceDate: '2027-12-29' },
  { ...base, id: 'c002', name: 'Мария Георгиева', phone: '+359887654321', address: 'bul. Bulgaria 45, Plovdiv',
    carModel: 'Toyota Yaris', carPlate: 'PB5678CD', lastServiceDate: '2026-01-15',
    smsSentAt: '2026-03-19T21:21:01' },
  { ...base, id: 'c003', name: 'Георги Иванов', phone: '+359889998877', address: 'ul. Hristo Botev 7, Rakovski',
    carModel: 'Opel Astra H', carPlate: 'PB9012EF', lastServiceDate: '2025-03-10',
    smsSentAt: '2026-03-03T11:15:00' },
  { ...base, id: 'c004', name: 'Елена Иванова', phone: '+359882223344', address: 'ul. Shipka 3, Asenovgrad',
    carModel: 'Skoda Octavia', carPlate: 'PB3456GH', lastServiceDate: '2025-03-19' },
  { ...base, id: 'c005', name: 'Николай Стоянов', phone: '+359885556677', address: 'bul. Maritsa 22, Plovdiv',
    carModel: 'Ford Focus', carPlate: 'PB7890IJ', lastServiceDate: '2025-04-02' },

  // 6: the reminder is due today (expiry in 7 days).
  { ...base, id: 'c006', name: 'Тест Днес', phone: '+359880000006',
    carModel: 'Dacia Logan', carPlate: 'PB0006TT', lastServiceDate: inspectedFor(addDays(today, 7)) },
  // 7: the reminder was due 10 days ago (overdue).
  { ...base, id: 'c007', name: 'Тест Просрочен', phone: '+359880000007',
    carModel: 'Renault Clio', carPlate: 'PB0007TT', lastServiceDate: inspectedFor(addDays(today, -3)) },
  // 8: expiry − 7 days is a Monday (day off). The reminder must show on Saturday.
  { ...base, id: 'c008', name: 'Тест Понеделник', phone: '+359880000008',
    carModel: 'Peugeot 308', carPlate: 'PB0008TT', lastServiceDate: inspectedFor(nextWeekday(addDays(today, 30), 1)) },
  // 9: the reminder is far away (expiry in 60 days).
  { ...base, id: 'c009', name: 'Тест Очаква', phone: '+359880000009',
    carModel: 'Fiat Punto', carPlate: 'PB0009TT', lastServiceDate: inspectedFor(addDays(today, 60)) },
  // 10: a very long name and car model (an SMS with them goes over 70 characters).
  { ...base, id: 'c010', name: 'Александра-Константина Христодулова-Papadopoulos', phone: '+359880000010',
    carModel: 'Mercedes-Benz Sprinter 316 CDI Extra Long High Roof', carPlate: 'PB0010TT',
    lastServiceDate: inspectedFor(addDays(today, 20)) },
  // 11: the expiry date (the anniversary) is a Sunday.
  { ...base, id: 'c011', name: 'Тест Неделя', phone: '+359880000011',
    carModel: 'Seat Ibiza', carPlate: 'PB0011TT', lastServiceDate: inspectedFor(nextWeekday(addDays(today, 45), 0)) },
  // 12: the last inspection was on 29 February.
  { ...base, id: 'c012', name: 'Тест Високосен', phone: '+359880000012',
    carModel: 'Honda Civic', carPlate: 'PB0012TT', lastServiceDate: lastLeapDay() },

  // A bad row: no phone. The dashboard must report it and load the other rows.
  { ...base, id: 'c013', name: 'Тест Без Телефон', phone: '',
    carModel: 'Lada Niva', carPlate: 'PB0013TT', lastServiceDate: inspectedFor(addDays(today, 90)) },

  // Vehicle type and phone call (specs D33, D34).
  // 90: a bus, due today; its inspection was 6 months before the expiry.
  { ...base, id: 'c090', name: 'Тест Автобус', phone: '+359880000090', vehicleType: 'bus',
    carModel: 'Setra S 415', carPlate: 'PB0090TT', lastServiceDate: addMonths(addDays(today, 7), -6) },
  // 91: a car whose owner wants a call, due today: "Обадих се" in "За известяване".
  { ...base, id: 'c091', name: 'Тест Обаждане', phone: '+359880000091', contactBy: 'call',
    carModel: 'Suzuki Vitara', carPlate: 'PB0091TT', lastServiceDate: inspectedFor(addDays(today, 5)) },
  // 92: a call customer who was called today: status "Обадено".
  { ...base, id: 'c092', name: 'Тест Обадено', phone: '+359880000092', contactBy: 'call',
    calledAt: `${today}T09:30:00`,
    carModel: 'Toyota Auris', carPlate: 'PB0092TT', lastServiceDate: inspectedFor(addDays(today, 4)) },
  // 93: a new electric car: the date is its registration, the first inspection is 36 months later.
  { ...base, id: 'c093', name: 'Тест Електромобил', phone: '+359880000093', vehicleType: 'electric', isNew: true,
    carModel: 'Tesla Model 3', carPlate: 'PB0093TT', lastServiceDate: registeredFor(addDays(today, 50)) },
  // 94: a new jeep, due today.
  { ...base, id: 'c094', name: 'Тест Нов Джип', phone: '+359880000094', vehicleType: 'jeep', isNew: true,
    carModel: 'Jeep Grand Cherokee', carPlate: 'PB0094TT', lastServiceDate: registeredFor(addDays(today, 6)) },
  // 95: a new bus whose owner wants a call, due today.
  { ...base, id: 'c095', name: 'Тест Нов Автобус', phone: '+359880000095', vehicleType: 'bus', isNew: true,
    contactBy: 'call',
    carModel: 'Mercedes-Benz Intouro', carPlate: 'PB0095TT', lastServiceDate: registeredFor(addDays(today, 3)) },
  // 97: a truck, due in 9 days (12 months by default, specs D37).
  { ...base, id: 'c097', name: 'Тест Камион', phone: '+359880000097', vehicleType: 'truck',
    carModel: 'Volvo FH 500', carPlate: 'PB0097TT', lastServiceDate: inspectedFor(addDays(today, 9)) },
  // 98: a new tractor whose owner wants a call.
  { ...base, id: 'c098', name: 'Тест Трактор', phone: '+359880000098', vehicleType: 'tractor', isNew: true,
    contactBy: 'call',
    carModel: 'John Deere 6R', carPlate: 'PB0098TT', lastServiceDate: registeredFor(addDays(today, 40)) },
  // 96: an electric car whose owner wants a call, overdue.
  { ...base, id: 'c096', name: 'Тест Електро Обаждане', phone: '+359880000096', vehicleType: 'electric',
    contactBy: 'call',
    carModel: 'Nissan Leaf', carPlate: 'PB0096TT', lastServiceDate: inspectedFor(addDays(today, -4)) },

  ...manyCustomers(),
];

/**
 * 50 more customers (c014–c063), so a list has the size of a real month.
 * They have the data of chapters 19 and 21 too (specs D33, D34, D37): of 8,
 * 3 are cars and 1 each a bus (6-month cycle), an electric car, a jeep, a
 * truck and a tractor; 1 in 7 is "Нов", and 1 in 5 wants a call. The cycles
 * 8, 7 and 5 have no common factor, so each vehicle type gets "Нов" and call
 * customers too. A call customer who was told has a call mark, not an SMS.
 * Most of them are "Очаква" with a reminder in the next 1 to 35 days: the
 * staff send in advance before a holiday and filter by 7, 10 and 30 days.
 * The "Просрочен" ones spread over the periods of their card.
 * The days are relative to today, like customers 6 to 12.
 */
function manyCustomers() {
  const FIRST = ['Петър', 'Димитър', 'Стефан', 'Христо', 'Тодор', 'Васил', 'Ангел', 'Борис', 'Калин',
    'Росен', 'Пламен', 'Марин', 'Йордан', 'Здравко', 'Красимир'];
  const FIRST_F = ['Десислава', 'Цветелина', 'Габриела', 'Радка', 'Веселина', 'Милена', 'Силвия',
    'Теодора', 'Надежда', 'Яна'];
  const LAST = ['Колев', 'Митев', 'Тонев', 'Динев', 'Генчев', 'Пеев', 'Радев', 'Славов', 'Бонев',
    'Кирилов', 'Маринов', 'Ангелов'];
  const CARS = ['VW Passat', 'Opel Corsa', 'BMW 320d', 'Audi A4', 'Toyota Corolla', 'Kia Ceed',
    'Hyundai i30', 'Skoda Fabia', 'Renault Megane', 'Citroen C3', 'Mazda 3', 'Nissan Qashqai',
    'Suzuki Vitara', 'Dacia Duster', 'Ford Fiesta', 'Volvo V60'];
  const BUSES = ['Setra S 515 HD', 'Mercedes-Benz Tourismo', 'Iveco Crossway', 'MAN Lion\'s Coach',
    'Isuzu Turquoise', 'Otokar Navigo'];
  const JEEPS = ['Jeep Wrangler', 'Toyota Land Cruiser', 'Suzuki Jimny', 'Land Rover Defender',
    'Mitsubishi Pajero', 'Lada Niva'];
  const ELECTRIC = ['Tesla Model 3', 'Nissan Leaf', 'VW ID.3', 'Renault Zoe', 'Hyundai Kona Electric',
    'BYD Atto 3'];
  const TRUCKS = ['Volvo FH', 'Scania R 450', 'MAN TGX', 'DAF XF', 'Mercedes-Benz Actros', 'Iveco S-Way'];
  const TRACTORS = ['John Deere 6R', 'New Holland T7', 'Fendt 724', 'Claas Arion 630', 'Беларус МТЗ 82', 'Kubota M7'];
  const PREFIX = ['PB', 'PB', 'PB', 'CB', 'PA', 'C', 'A', 'EH'];

  // Days from today to the expiry date, one entry per customer, by group.
  // Pending: reminder (expiry − 7) in 1–35 days. Some sit on the 7, 10 and
  // 30 day edges of the filter.
  const pending = [8, 9, 9, 10, 11, 12, 13, 14, 14, 15, 16, 17, 17, 18, 19, 20, 22, 24,
    26, 28, 30, 33, 35, 37, 38, 40, 42];
  const due = [0, 1, 3, 5, 7];              // reminder day reached, no SMS (0 = expiry today)
  // SMS already sent this cycle: [days to expiry, days since the SMS]. Spread
  // over the periods of the card "Известени" (today to 12 months).
  const sent = [[0, 6], [2, 0], [6, 0], [9, 1], [12, 3], [16, 8], [21, 5], [45, 20],
    [60, 50], [90, 120], [200, 150]];
  // Expiry date past. Spread over the periods of the card: 7 and 10 days, 1 to 12 months.
  const overdue = [-1, -5, -8, -14, -30, -45, -60, -120, -200, -300];
  const far = [75, 120, 180, 240, 300];     // reminder months away

  const plan = [
    ...pending.map(days => ({ days })),
    ...due.map(days => ({ days })),
    ...sent.map(([days, sentDaysAgo]) => ({ days, sentDaysAgo })),
    ...overdue.map(days => ({ days })),
    ...far.map(days => ({ days })),
  ];

  return plan.map(({ days, sentDaysAgo }, i) => {
    const n = 14 + i;
    const female = i % 3 === 2;
    const first = female ? FIRST_F[i % FIRST_F.length] : FIRST[i % FIRST.length];
    // Bulgarian family names take "-а" for a woman.
    const last = LAST[(i * 7) % LAST.length] + (female ? 'а' : '');
    const num = String(n).padStart(4, '0');
    const vehicleType = ['car', 'electric', 'car', 'bus', 'car', 'jeep', 'truck', 'tractor'][i % 8];
    const contactBy = i % 5 === 2 ? 'call' : 'sms';
    const expiry = addDays(today, days);
    const toldAt = sentDaysAgo !== undefined
      ? `${addDays(today, -sentDaysAgo)}T10:${String(10 + i).slice(-2)}:00` : null;
    const models = { car: CARS, jeep: JEEPS, bus: BUSES, electric: ELECTRIC, truck: TRUCKS, tractor: TRACTORS }[vehicleType];
    return {
      ...base,
      id: `c${String(n).padStart(3, '0')}`,
      name: `${first} ${last}`,
      phone: `+3598800${String(n).padStart(5, '0')}`,
      carModel: models[(i * 5) % models.length],
      carPlate: `${PREFIX[i % PREFIX.length]}${num}${'ABEHKMTX'[i % 8]}${'ABEHKMTX'[(i * 3) % 8]}`,
      vehicleType,
      isNew: i % 7 === 3,
      contactBy,
      // A bus has 6 months between inspections (specs D33).
      // A new vehicle: its registration, 36 months before the first inspection.
      // A bus has 6 months between inspections (specs D37).
      lastServiceDate: i % 7 === 3 ? registeredFor(expiry)
        : vehicleType === 'bus' ? addMonths(expiry, -6) : inspectedFor(expiry),
      smsSentAt: contactBy === 'sms' ? toldAt : null,
      calledAt: contactBy === 'call' ? toldAt : null,
    };
  });
}

// Fixed-date public holidays, this year and the next. Enough for a test file.
const FIXED = ['01-01', '03-03', '05-01', '05-06', '05-24', '09-06', '09-22', '12-24', '12-25', '12-26'];
const holidays = [thisYear, thisYear + 1].flatMap(year => FIXED.map(day => `${year}-${day}`));

const force = process.argv.includes('--force');
const file = dataFile();
let fileExists = true;
try { await fs.access(file); } catch { fileExists = false; }

if (fileExists && !force) {
  console.error(`The file exists: ${file}`);
  console.error('Nothing was changed. Use --force to replace it with test data.');
  process.exit(1);
}
if (fileExists) await fs.rm(file);

await writeData({
  customers,
  businessName: 'Автосервиз Тест',
  smsTemplate: DEFAULT_TEMPLATE,
  smsPricePerSegment: DEFAULT_PRICE,
  weeklyDaysOff: DEFAULT_WEEKLY_DAYS_OFF,
  holidays,
});

const data = await readData();
console.log(`Wrote ${file}`);
console.log(`${data.customers.length} customers load, ${data.problems.length} bad row (made on purpose).`);
