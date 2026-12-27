export const SHOP = {
  name: "بقالة النور",
  tagline: "بقالة ومواد غذائية",
  address: "١٢ شارع مصطفى كامل، سموحة، الإسكندرية",
  phone: "0100 447 2211",
  taxId: "٥٤٢-١٩٨-٣٣٧",
  owner: "صابر عبد الحميد",
  email: "saber@elnour.market"
};

export const OWNER = { email: "saber@elnour.market", password: "elnour2026" };

export const CATEGORIES = ["بقالة", "مشروبات", "ألبان", "منظفات", "مخبوزات", "عناية شخصية"];
export const UNITS = ["علبة", "كيس", "كرتونة", "كيلو", "زجاجة", "قطعة"];
export const PAYMENTS = [
  { id: "cash", label: "كاش" },
  { id: "card", label: "فيزا" },
  { id: "wallet", label: "محفظة" }
];

export const seedItems = [
  { name: "زيت ذرة ١ لتر", barcode: "6221001140215", category: "بقالة", price: 96, cost: 82, stock: 24, unit: "زجاجة" },
  { name: "سكر أبيض ١ كجم", barcode: "6221001220314", category: "بقالة", price: 46, cost: 39, stock: 40, unit: "كيس" },
  { name: "أرز مصري ١ كجم", barcode: "6221001330422", category: "بقالة", price: 42, cost: 35, stock: 32, unit: "كيس" },
  { name: "شاي ناعم ٢٥٠ جم", barcode: "6221001440531", category: "بقالة", price: 68, cost: 57, stock: 18, unit: "علبة" },
  { name: "مكرونة إسباجتي ٤٠٠ جم", barcode: "6221001550640", category: "بقالة", price: 19, cost: 14, stock: 46, unit: "كيس" },
  { name: "صلصة طماطم ٣٢٠ جم", barcode: "6221001660759", category: "بقالة", price: 16, cost: 11.5, stock: 38, unit: "علبة" },
  { name: "دقيق فاخر ١ كجم", barcode: "6221001770868", category: "بقالة", price: 34, cost: 27, stock: 22, unit: "كيس" },
  { name: "عدس أصفر ١ كجم", barcode: "6221001880977", category: "بقالة", price: 56, cost: 47, stock: 14, unit: "كيس" },
  { name: "فول مدمس ١ كجم", barcode: "6221001991086", category: "بقالة", price: 49, cost: 41, stock: 16, unit: "كيس" },
  { name: "تونة قطع ١٨٠ جم", barcode: "6221002111195", category: "بقالة", price: 66, cost: 55, stock: 20, unit: "علبة" },
  { name: "مياه معدنية ١.٥ لتر", barcode: "6221002221204", category: "مشروبات", price: 11, cost: 8, stock: 60, unit: "زجاجة" },
  { name: "مشروب غازي ١ لتر", barcode: "6221002331313", category: "مشروبات", price: 27, cost: 21, stock: 30, unit: "زجاجة" },
  { name: "عصير مانجو ١ لتر", barcode: "6221002441422", category: "مشروبات", price: 36, cost: 28, stock: 18, unit: "كرتونة" },
  { name: "قهوة تركي ١٠٠ جم", barcode: "6221002551531", category: "مشروبات", price: 84, cost: 69, stock: 9, unit: "علبة" },
  { name: "لبن كامل الدسم ١ لتر", barcode: "6221002661640", category: "ألبان", price: 44, cost: 37, stock: 12, unit: "علبة" },
  { name: "جبنة بيضاء ٥٠٠ جم", barcode: "6221002771759", category: "ألبان", price: 78, cost: 64, stock: 10, unit: "علبة" },
  { name: "زبادي طبيعي ١٠٥ جم", barcode: "6221002881868", category: "ألبان", price: 9, cost: 6.5, stock: 36, unit: "علبة" },
  { name: "بيض طبق ٣٠ بيضة", barcode: "6221002991977", category: "ألبان", price: 172, cost: 152, stock: 8, unit: "طبق" },
  { name: "خبز توست ٦٠٠ جم", barcode: "6221003112086", category: "مخبوزات", price: 32, cost: 25, stock: 15, unit: "كيس" },
  { name: "بسكويت شاي ٤٠٠ جم", barcode: "6221003222195", category: "مخبوزات", price: 38, cost: 30, stock: 21, unit: "علبة" },
  { name: "مسحوق غسيل ٣ كجم", barcode: "6221003332204", category: "منظفات", price: 215, cost: 186, stock: 7, unit: "كرتونة" },
  { name: "سائل أطباق ١ لتر", barcode: "6221003442313", category: "منظفات", price: 52, cost: 42, stock: 13, unit: "زجاجة" },
  { name: "كلور ١ لتر", barcode: "6221003552422", category: "منظفات", price: 24, cost: 18, stock: 4, unit: "زجاجة" },
  { name: "صابون تواليت ٤ قطع", barcode: "6221003662531", category: "عناية شخصية", price: 62, cost: 50, stock: 11, unit: "علبة" },
  { name: "معجون أسنان ١٠٠ مل", barcode: "6221003772640", category: "عناية شخصية", price: 48, cost: 38, stock: 16, unit: "علبة" },
  { name: "شامبو ٤٠٠ مل", barcode: "6221003882759", category: "عناية شخصية", price: 124, cost: 102, stock: 3, unit: "زجاجة" }
];

export const money = (value) =>
  `${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} ج.م`;

export const countWord = (count) => {
  if (count === 1) return "فاتورة واحدة";
  if (count === 2) return "فاتورتين";
  if (count <= 10) return `${Number(count).toLocaleString("en-US")} فواتير`;
  return `${Number(count).toLocaleString("en-US")} فاتورة`;
};

export const num = (value) => Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export const arabicDay = (date) => WEEKDAYS[date.getDay()];
export const arabicDate = (date) => `${date.getDate()} ${MONTHS[date.getMonth()]}`;
export const arabicFull = (date) => `${arabicDay(date)} ${arabicDate(date)} ${date.getFullYear()}`;

export const arabicTime = (date) => {
  const hours = date.getHours();
  const suffix = hours < 12 ? "ص" : "م";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(date.getMinutes()).padStart(2, "0")} ${suffix}`;
};

export const dayKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const parseDay = (key) => {
  const [y, m, d] = String(key).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
};

export const lastDays = (count) => {
  const out = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  for (let index = count - 1; index >= 0; index -= 1) {
    const d = new Date(cursor);
    d.setDate(d.getDate() - index);
    out.push(d);
  }
  return out;
};

const rng = (seed) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const TIMES = [
  [9, 12], [10, 4], [10, 51], [11, 26], [12, 9], [12, 50], [13, 34],
  [14, 5], [15, 18], [15, 32], [16, 48], [17, 21], [18, 6], [19, 40]
];

export const seedInvoices = (items) => {
  const random = rng(20260127);
  const invoices = [];
  let number = 1041;
  const days = lastDays(8);

  days.forEach((day, dayIndex) => {
    const isToday = dayIndex === days.length - 1;
    const count = isToday ? 6 : 5 + Math.floor(random() * 5);
    const times = TIMES.slice(0, count);
    times.forEach(([hour, minute], index) => {
      const at = new Date(day);
      at.setHours(hour, minute, 0, 0);
      if (isToday && at.getTime() > Date.now() - 15 * 60 * 1000) return;
      const lines = 1 + Math.floor(random() * 3);
      const picked = [];
      for (let line = 0; line < lines; line += 1) {
        const item = items[Math.floor(random() * items.length)];
        if (picked.some((entry) => entry.id === item.id)) continue;
        picked.push({
          id: item.id,
          name: item.name,
          barcode: item.barcode,
          price: item.price,
          cost: item.cost,
          unit: item.unit,
          qty: 1 + Math.floor(random() * 3)
        });
      }
      const subtotal = picked.reduce((sum, line) => sum + line.price * line.qty, 0);
      const roll = random();
      const payment = roll > 0.72 ? "card" : roll > 0.52 ? "wallet" : "cash";
      invoices.push({
        id: `inv-${number}`,
        number,
        at: at.toISOString(),
        items: picked,
        subtotal,
        discount: 0,
        total: subtotal,
        payment,
        cashier: SHOP.owner,
        customer: ""
      });
      number += 1;
    });
  });

  return invoices;
};
