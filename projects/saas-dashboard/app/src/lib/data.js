/**
 * Seed data for the workspace.
 *
 * Everything on the dashboard is derived from these records: monthly recurring
 * revenue is the sum of the accounts that were live in a given month, churn is
 * the count of accounts that left inside the window, and the plan mix is a
 * group-by over the same rows. Nothing is a typed-in number.
 */

const DAY = 86400000;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COMPANIES = [
  "Northwind Labs", "Cobalt Studio", "Ridgeway Health", "Fernway", "Bright Harbor",
  "Sable & Co.", "Kite Analytics", "Marlowe Group", "Atlas Foundry", "Pinecrest Dental",
  "Lumen Works", "Quarry Digital", "Redwood Legal", "Saltwater Media", "Thistle & Vine",
  "Union Square Fitness", "Vantage Point", "Willowbrook", "Yardstick", "Zephyr Travel",
  "Anchor Point", "Basalt Systems", "Cedarline", "Driftwood Co.", "Elmwood Partners",
  "Fairhaven", "Granite Peak", "Harborview", "Ironclad Security", "Juniper Health",
  "Keystone Builders", "Longview Capital", "Maple Street Bakery", "Nightjar Games",
  "Opaline", "Province Press", "Quill & Ledger", "Riverbend Clinic", "Stonebridge",
  "Tidewater", "Umbra Design", "Verdant Farms", "Westgate Supply", "Foxglove",
  "Copperline", "Brookfield", "Silverleaf", "Ashgrove", "Bluefin Robotics",
  "Coastal Freight", "Dovetail Interiors", "Ember & Oak", "Fieldnote", "Glasswing",
  "Holloway Foods", "Ivory Lane", "Jetstream Logistics", "Kindred Care", "Larkspur Events",
  "Mosswell", "Nimbus Cloud", "Orchard Row", "Pilotfish", "Rookery"
];

const FIRST = ["Mona", "Omar", "Salma", "Karim", "Nadia", "Youssef", "Layla", "Hassan", "Dina", "Tarek",
  "Amina", "Bilal", "Farah", "Hala", "Idris", "Jana", "Khalid", "Lina", "Mahmoud", "Nour",
  "Rania", "Sami", "Talia", "Waleed", "Yara", "Zain", "Rami", "Sara", "Adel", "Mariam"];

const LAST = ["Haddad", "Fahmy", "Nasser", "Sultan", "Rashid", "Kamel", "Aziz", "Mansour", "Habib", "Salem",
  "Halabi", "Bishara", "Darwish", "Gaber", "Hamdan", "Ibrahim", "Jaber", "Khoury", "Latif", "Mahfouz",
  "Nabil", "Othman", "Qasim", "Riad", "Sabbagh", "Tawil", "Umar", "Wahba", "Younis", "Zaki"];

const COUNTRIES = [
  ["Egypt", "Cairo"], ["Egypt", "Alexandria"], ["United Arab Emirates", "Dubai"], ["Saudi Arabia", "Riyadh"],
  ["Jordan", "Amman"], ["Qatar", "Doha"], ["Kuwait", "Kuwait City"], ["Morocco", "Casablanca"],
  ["United Kingdom", "London"], ["Germany", "Berlin"], ["Netherlands", "Amsterdam"], ["Turkey", "Istanbul"]
];

const PLANS = {
  Starter: { price: 49, seat: 12 },
  Growth: { price: 149, seat: 18 },
  Scale: { price: 399, seat: 25 },
  Enterprise: { price: 899, seat: 30 }
};

const TEAM_SEED = [
  { name: "Yara Haddad", email: "yara@meridian.app", role: "owner", title: "Head of revenue" },
  { name: "Omar Fahmy", email: "omar@meridian.app", role: "member", title: "Account manager" },
  { name: "Salma Nasser", email: "salma@meridian.app", role: "member", title: "Customer success" },
  { name: "Karim Sultan", email: "karim@meridian.app", role: "member", title: "Account manager" },
  { name: "Nadia Rashid", email: "nadia@meridian.app", role: "member", title: "Finance" }
];

export function buildSeed(now = Date.now()) {
  const rnd = mulberry32(20260517);

  const team = TEAM_SEED.map((member, index) => ({
    id: `usr_${index + 1}`,
    name: member.name,
    email: member.email,
    role: member.role,
    title: member.title,
    status: "active",
    joinedAt: new Date(now - (420 - index * 40) * DAY).toISOString(),
    lastActive: new Date(now - Math.round(rnd() * 8) * 3600000).toISOString()
  }));

  const customers = COMPANIES.map((company, index) => {
    const plan = index % 11 === 0 ? "Enterprise" : index % 4 === 0 ? "Scale" : index % 3 === 0 ? "Growth" : "Starter";
    const seats = 1 + Math.floor(rnd() * (plan === "Starter" ? 3 : plan === "Growth" ? 9 : plan === "Scale" ? 18 : 30));
    const base = PLANS[plan];
    const mrr = base.price + Math.max(0, seats - 1) * base.seat;

    const joinedDaysAgo = 20 + Math.floor(Math.pow(rnd(), 1.7) * 700);
    const joinedAt = new Date(now - joinedDaysAgo * DAY).toISOString();

    const roll = rnd();
    let status = "active";
    if (roll > 0.94) status = "churned";
    else if (roll > 0.88) status = "past_due";
    else if (roll > 0.82) status = "trialing";

    let churnedAt = null;
    if (status === "churned") {
      const maxAgo = Math.max(6, joinedDaysAgo - 30);
      const churnedDaysAgo = 6 + Math.floor(rnd() * Math.min(210, maxAgo));
      churnedAt = new Date(now - churnedDaysAgo * DAY).toISOString();
    }

    const [country, city] = COUNTRIES[Math.floor(rnd() * COUNTRIES.length)];
    const contact = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`;
    const owner = team[1 + Math.floor(rnd() * (team.length - 1))];
    const health = status === "churned" ? Math.round(20 + rnd() * 20)
      : status === "past_due" ? Math.round(35 + rnd() * 25)
      : status === "trialing" ? Math.round(55 + rnd() * 30)
      : Math.round(58 + rnd() * 40);

    return {
      id: `cus_${String(index + 1).padStart(3, "0")}`,
      company,
      contact,
      email: `${contact.toLowerCase().replace(/[^a-z]+/g, ".")}@${company.toLowerCase().replace(/[^a-z]+/g, "")}.com`,
      plan,
      seats,
      mrr,
      status,
      health,
      country,
      city,
      joinedAt,
      churnedAt,
      ownerId: owner.id,
      notes: ""
    };
  });

  const events = [];
  customers
    .slice()
    .sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt))
    .slice(0, 6)
    .forEach((customer, index) => {
      events.push({
        id: `evt_new_${index}`,
        type: "new",
        at: customer.joinedAt,
        text: `${customer.company} started on ${customer.plan} — ${customer.seats} seat${customer.seats > 1 ? "s" : ""}`,
        customerId: customer.id
      });
    });
  customers
    .filter((customer) => customer.status === "churned")
    .slice(0, 4)
    .forEach((customer, index) => {
      events.push({
        id: `evt_churn_${index}`,
        type: "churn",
        at: customer.churnedAt,
        text: `${customer.company} cancelled their ${customer.plan} plan`,
        customerId: customer.id
      });
    });
  customers
    .filter((customer) => customer.status === "past_due")
    .slice(0, 3)
    .forEach((customer, index) => {
      events.push({
        id: `evt_due_${index}`,
        type: "risk",
        at: new Date(now - (index + 1) * DAY).toISOString(),
        text: `${customer.company} payment failed — card declined`,
        customerId: customer.id
      });
    });

  events.sort((a, b) => new Date(b.at) - new Date(a.at));

  return {
    version: 1,
    workspace: {
      name: "Meridian",
      currency: "USD",
      region: "MENA",
      createdAt: new Date(now - 720 * DAY).toISOString(),
      notifyOnChurn: true,
      notifyOnPaymentFail: true,
      weeklyDigest: true
    },
    users: team,
    customers,
    invites: [
      { id: "inv_1", email: "hala@meridian.app", role: "member", sentAt: new Date(now - 3 * DAY).toISOString(), invitedBy: "usr_1" },
      { id: "inv_2", email: "sami@meridian.app", role: "member", sentAt: new Date(now - 9 * DAY).toISOString(), invitedBy: "usr_1" }
    ],
    events
  };
}

/* ------------------------------- metrics -------------------------------- */

const monthEnd = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);

function activeAt(customer, when) {
  const joined = new Date(customer.joinedAt);
  if (joined > when) return false;
  if (customer.churnedAt && new Date(customer.churnedAt) <= when) return false;
  return true;
}

export function mrrAt(customers, when) {
  return customers.reduce((sum, customer) => (activeAt(customer, when) ? sum + customer.mrr : sum), 0);
}

export function customersAt(customers, when) {
  return customers.filter((customer) => activeAt(customer, when)).length;
}

export function monthlySeries(customers, months = 12, now = Date.now()) {
  const today = new Date(now);
  const series = [];
  for (let index = months - 1; index >= 0; index -= 1) {
    const point = new Date(today.getFullYear(), today.getMonth() - index, 1);
    const end = monthEnd(point);
    const start = new Date(point.getFullYear(), point.getMonth(), 1);
    const newMrr = customers
      .filter((customer) => {
        const joined = new Date(customer.joinedAt);
        return joined >= start && joined <= end;
      })
      .reduce((sum, customer) => sum + customer.mrr, 0);
    const churnedMrr = customers
      .filter((customer) => {
        if (!customer.churnedAt) return false;
        const left = new Date(customer.churnedAt);
        return left >= start && left <= end;
      })
      .reduce((sum, customer) => sum + customer.mrr, 0);
    series.push({
      key: `${point.getFullYear()}-${String(point.getMonth() + 1).padStart(2, "0")}`,
      label: point.toLocaleString("en-GB", { month: "short" }),
      mrr: mrrAt(customers, end),
      customers: customersAt(customers, end),
      newMrr,
      churnedMrr
    });
  }
  return series;
}

export function planMix(customers, now = Date.now()) {
  const when = new Date(now);
  const rows = Object.keys(PLANS).map((plan) => {
    const accounts = customers.filter((customer) => customer.plan === plan && activeAt(customer, when));
    return {
      plan,
      count: accounts.length,
      mrr: accounts.reduce((sum, customer) => sum + customer.mrr, 0)
    };
  });
  return rows;
}

export function kpis(customers, now = Date.now()) {
  const today = new Date(now);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonthEnd = new Date(monthStart.getTime() - 1);
  const thirtyDaysAgo = new Date(now - 30 * DAY);

  const mrr = mrrAt(customers, today);
  const active = customersAt(customers, today);
  const previousMrr = mrrAt(customers, lastMonthEnd);
  const previousActive = customersAt(customers, lastMonthEnd);

  const churnedInWindow = customers.filter((customer) => customer.churnedAt && new Date(customer.churnedAt) >= thirtyDaysAgo);
  const baseAtStart = customersAt(customers, thirtyDaysAgo) || 1;
  const churnRate = (churnedInWindow.length / baseAtStart) * 100;

  const newMrrInWindow = customers
    .filter((customer) => new Date(customer.joinedAt) >= thirtyDaysAgo)
    .reduce((sum, customer) => sum + customer.mrr, 0);
  const nrr = previousMrr > 0 ? ((mrr - newMrrInWindow) / previousMrr) * 100 : 100;

  return {
    mrr,
    mrrDelta: previousMrr ? ((mrr - previousMrr) / previousMrr) * 100 : 0,
    active,
    activeDelta: previousActive ? active - previousActive : 0,
    churnRate,
    churnedCount: churnedInWindow.length,
    nrr,
    arpa: active ? mrr / active : 0,
    atRisk: customers.filter((customer) => customer.status === "past_due" || customer.health < 45).length
  };
}

export { PLANS, DAY };
