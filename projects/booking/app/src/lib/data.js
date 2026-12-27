/* بيانات مركز حركة: الخدمات، الفريق، المواعيد، وأدوات الوقت. */

export const CLINIC = {
  name: "مركز حركة",
  tagline: "علاج طبيعي وتأهيل",
  phone: "0100 234 5678",
  phoneIntl: "+201002345678",
  whatsapp: "201002345678",
  address: "١٢ شارع الجلاء، سموحة، الإسكندرية",
  hours: "السبت – الخميس · ١٠ صباحًا – ٧ مساءً",
  note: "الجمعة مغلق"
};

export const SERVICES = [
  {
    id: "assessment",
    name: "تقييم أولي",
    minutes: 45,
    price: 250,
    summary: "جلسة تشخيص لتحديد سبب الألم ووضع خطة العلاج المناسبة.",
    staffIds: ["salma", "omar"]
  },
  {
    id: "session",
    name: "جلسة علاج طبيعي",
    minutes: 45,
    price: 400,
    summary: "تمارين موجّهة وعلاج يدوي للألم المزمن أو بعد الجراحة.",
    staffIds: ["salma", "omar", "heba"]
  },
  {
    id: "massage",
    name: "مساج علاجي",
    minutes: 60,
    price: 450,
    summary: "تخفيف شد العضلات وتيبس الرقبة والكتف بعد ساعات العمل الطويلة.",
    staffIds: ["heba"]
  },
  {
    id: "rehab",
    name: "تأهيل بعد إصابة",
    minutes: 60,
    price: 500,
    summary: "برنامج تدريجي للعودة للرياضة أو الحركة اليومية بعد الإصابة.",
    staffIds: ["omar", "salma"]
  },
  {
    id: "home",
    name: "زيارة منزلية",
    minutes: 60,
    price: 600,
    summary: "نفس الجلسة في بيتك داخل الإسكندرية، للحركة المحدودة بعد العمليات.",
    staffIds: ["salma", "heba"]
  }
];

export const STAFF = [
  { id: "salma", name: "د. سلمى الشاذلي", title: "أخصائية علاج طبيعي", years: 9, focus: "العمود الفقري وإصابات الرقبة" },
  { id: "omar", name: "د. عمر الجندي", title: "أخصائي تأهيل رياضي", years: 6, focus: "الرباط الصليبي وإصابات الملاعب" },
  { id: "heba", name: "أ. هبة منصور", title: "علاج يدوي ومساج", years: 11, focus: "شد العضلات والصداع التوتري" }
];

export const STATUSES = {
  confirmed: { label: "مؤكد", tone: "ok" },
  arrived: { label: "وصل", tone: "info" },
  completed: { label: "مكتمل", tone: "done" },
  cancelled: { label: "ملغي", tone: "off" },
  no_show: { label: "لم يحضر", tone: "warn" }
};

const OPEN_HOUR = 10;
const CLOSE_HOUR = 19;
const STEP = 30;

export const dayKey = (date) => {
  const copy = new Date(date);
  copy.setHours(12, 0, 0, 0);
  return `${copy.getFullYear()}-${String(copy.getMonth() + 1).padStart(2, "0")}-${String(copy.getDate()).padStart(2, "0")}`;
};

export const parseDay = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
};

export const isClosed = (date) => date.getDay() === 5;

export function upcomingDays(count = 14, from = new Date()) {
  const days = [];
  const cursor = new Date(from);
  cursor.setHours(12, 0, 0, 0);
  while (days.length < count) {
    if (!isClosed(cursor)) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export const arabicDay = (date) =>
  new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long" }).format(date);

export const arabicDate = (date) =>
  new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long" }).format(date);

export const arabicFullDate = (key) =>
  new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(parseDay(key));

export const money = (value) => `${new Intl.NumberFormat("en-US").format(value)} ج.م`;

export const minutesToLabel = (minutes) => `${minutes} دقيقة`;

export function timeLabel(time) {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour < 12 ? "ص" : "م";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export const endTime = (time, minutes) => {
  const [hour, minute] = time.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export function serviceById(id) {
  return SERVICES.find((service) => service.id === id) || SERVICES[0];
}

export function staffById(id) {
  return STAFF.find((member) => member.id === id) || null;
}

export function staffForService(service) {
  return STAFF.filter((member) => service.staffIds.includes(member.id));
}

/** المواعيد المتاحة ليوم معيّن، بعد استبعاد المحجوز والأوقات اللي فاتت. */
export function slotsFor({ day, service, staffId, bookings, now = new Date() }) {
  const date = parseDay(day);
  if (isClosed(date)) return [];
  const staff = staffId ? [staffId] : staffForService(service).map((member) => member.id);
  const times = [];
  for (let minutes = OPEN_HOUR * 60; minutes + service.minutes <= CLOSE_HOUR * 60; minutes += STEP) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    if (day === dayKey(now)) {
      const start = new Date(date);
      start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
      if (start <= now) continue;
    }
    const free = staff.filter((memberId) => !bookings.some((booking) =>
      booking.day === day && booking.time === time && booking.staffId === memberId &&
      booking.status !== "cancelled"
    ));
    if (free.length > 0) times.push({ time, staffIds: free });
  }
  return times;
}

export function nextAvailableDay({ service, staffId, bookings, days = 14, now = new Date() }) {
  for (const date of upcomingDays(days, now)) {
    const key = dayKey(date);
    const slots = slotsFor({ day: key, service, staffId, bookings, now });
    if (slots.length > 0) return key;
  }
  return null;
}

const NAMES = [
  "منى عبد الرحمن", "أحمد شوقي", "ياسمين فؤاد", "خالد الشرقاوي", "سارة الجمل",
  "محمد عبد الله", "دينا سمير", "حسن الديب", "نورهان عادل", "طارق زكي",
  "هالة فتحي", "كريم منصور", "إيمان صابر", "عمرو الشامي", "ريهام ناصر",
  "مصطفى كامل", "لمياء رشدي", "شريف حجازي", "أسماء توفيق", "بلال قاسم"
];

export function seedBookings(now = new Date()) {
  const bookings = [];
  const days = upcomingDays(6, now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const pastDays = [dayKey(yesterday)];

  const pick = (index) => NAMES[index % NAMES.length];
  const phone = (index) => `010${String(23000000 + index * 137).slice(0, 8)}`;

  let counter = 0;
  days.forEach((date, dayIndex) => {
    const key = dayKey(date);
    const count = dayIndex === 0 ? 5 : 4;
    for (let index = 0; index < count; index += 1) {
      const service = SERVICES[(dayIndex + index) % SERVICES.length];
      const staffId = service.staffIds[index % service.staffIds.length];
      const hour = 10 + ((index * 2 + dayIndex) % 8);
      const time = `${String(hour).padStart(2, "0")}:${index % 2 === 0 ? "00" : "30"}`;
      if (bookings.some((row) => row.day === key && row.time === time && row.staffId === staffId)) continue;
      const status = dayIndex === 0 && index < 2 ? (index === 0 ? "completed" : "arrived") : "confirmed";
      counter += 1;
      bookings.push({
        id: `bk_seed_${counter}`,
        code: `HR-${1200 + counter}`,
        serviceId: service.id,
        staffId,
        day: key,
        time,
        name: pick(counter + dayIndex),
        phone: phone(counter),
        email: "",
        notes: "",
        status,
        createdAt: new Date(now.getTime() - (dayIndex + 1) * 3600000).toISOString()
      });
    }
  });

  pastDays.forEach((key, index) => {
    counter += 1;
    bookings.push({
      id: `bk_seed_p${index}`,
      code: `HR-${1200 + counter}`,
      serviceId: "session",
      staffId: "salma",
      day: key,
      time: "12:00",
      name: pick(index + 3),
      phone: phone(index + 4),
      email: "",
      notes: "",
      status: index === 0 ? "completed" : "cancelled",
      createdAt: new Date(now.getTime() - 30 * 3600000).toISOString()
    });
  });

  return bookings;
}
