/**
 * Sample catalogue for the demo. Everything lives in this file: no network
 * requests, no external images. Each product points at one of the inline SVG
 * drawings in components/ProductArt.jsx through its `art` key.
 */
export const categories = ["All", "Electronics", "Home & Kitchen", "Fashion", "Fitness"];

export const products = [
  {
    id: "aurel-headphones",
    name: "Aurel Wireless Headphones",
    category: "Electronics",
    price: 3250,
    wasPrice: 3800,
    rating: 4.6,
    reviews: 214,
    art: "headphones",
    tone: ["#ece7d3", "#d8d6bb"],
    blurb: "Over-ear headphones with 40 hours of battery and active noise cancelling.",
    description:
      "A pair of headphones built for long listening sessions: soft memory-foam cups, a folding headband that survives a bag, and enough battery for a week of commuting on one charge.",
    features: ["40-hour battery life", "Active noise cancelling", "USB-C fast charge", "Foldable, hard case included"],
    stock: 12
  },
  {
    id: "terra-mug-set",
    name: "Terra Ceramic Mug Set",
    category: "Home & Kitchen",
    price: 420,
    rating: 4.7,
    reviews: 176,
    art: "mug",
    tone: ["#f6efe6", "#ead9c6"],
    blurb: "Two stoneware mugs, 300 ml each, glazed in a warm sand tone.",
    description:
      "Thick-walled stoneware that keeps coffee warm through a long morning. The glaze is slightly uneven from mug to mug, which is the point: these are made in small batches, not stamped out.",
    features: ["Set of two, 300 ml", "Dishwasher and microwave safe", "Reactive glaze finish", "Made in small batches"],
    stock: 40
  },
  {
    id: "nile-runner-sneakers",
    name: "Nile Runner Sneakers",
    category: "Fashion",
    price: 1890,
    wasPrice: 2200,
    rating: 4.5,
    reviews: 341,
    art: "sneaker",
    tone: ["#e9e7da", "#cfd6c4"],
    blurb: "Everyday running shoes with a knit upper and a foam midsole.",
    description:
      "Light enough for a 5 km, cushioned enough for a long day on your feet. The knit upper breathes in summer and the outsole has enough grip for wet stone.",
    features: ["Knit upper", "EVA foam midsole", "Rubber outsole", "Sizes 39–46"],
    stock: 23
  },
  {
    id: "cork-yoga-mat",
    name: "Cork Yoga Mat",
    category: "Fitness",
    price: 980,
    rating: 4.7,
    reviews: 149,
    art: "mat",
    tone: ["#f7f1e6", "#e8d9c2"],
    blurb: "Cork on top of natural rubber, with more grip as you sweat.",
    description:
      "Cork gets grippier when it is wet, which is the opposite of a foam mat. The rubber base stays flat on a hard floor, and there is no plastic smell out of the box.",
    features: ["4 mm thickness", "Cork over natural rubber", "183 × 61 cm", "Carry strap included"],
    stock: 19
  },
  {
    id: "nomad-gan-charger",
    name: "Nomad 65W GaN Charger",
    category: "Electronics",
    price: 890,
    rating: 4.4,
    reviews: 138,
    art: "charger",
    tone: ["#e9f2ec", "#cbdcc0"],
    blurb: "A pocket-sized 65W charger with two USB-C ports and one USB-A.",
    description:
      "One charger for the laptop, the phone and the headphones. Gallium nitride keeps it small enough to disappear in a coat pocket, and it splits its 65W across three ports without dropping the laptop.",
    features: ["65W total output", "2 × USB-C, 1 × USB-A", "Foldable plug", "Over-current protection"],
    stock: 34
  },
  {
    id: "halogen-table-lamp",
    name: "Halogen Table Lamp",
    category: "Home & Kitchen",
    price: 1490,
    wasPrice: 1750,
    rating: 4.5,
    reviews: 64,
    art: "lamp",
    tone: ["#fdf3e2", "#f3dfbd"],
    blurb: "A brass desk lamp with a warm dimmable bulb and a weighted base.",
    description:
      "A reading lamp with a shade that tilts where you point it and a base heavy enough to stay put. The dimmer runs from a low evening glow to something bright enough to work under.",
    features: ["Stepless dimmer", "Warm 2700K bulb included", "Weighted brass base", "1.8 m fabric cable"],
    stock: 7
  },
  {
    id: "cairo-canvas-tote",
    name: "Cairo Canvas Tote",
    category: "Fashion",
    price: 540,
    rating: 4.4,
    reviews: 93,
    art: "tote",
    tone: ["#eef2ea", "#d9e4d4"],
    blurb: "Heavy cotton canvas, 15-inch laptop pocket, inside zip.",
    description:
      "A tote that holds a laptop, a water bottle and the rest of it without the strap digging in. Washed heavy canvas, a padded sleeve, and a zip pocket for the things that get lost.",
    features: ["16 oz washed canvas", "Padded 15-inch laptop sleeve", "Inside zip pocket", "Machine washable cold"],
    stock: 26
  },
  {
    id: "adjustable-dumbbell",
    name: "Adjustable Dumbbell 20 kg",
    category: "Fitness",
    price: 2750,
    wasPrice: 3100,
    rating: 4.6,
    reviews: 112,
    art: "dumbbell",
    tone: ["#ece9de", "#d2d0c2"],
    blurb: "One dumbbell, five weights, from 4 kg to 20 kg in a twist.",
    description:
      "A set of plates in one handle: turn the collar and lift, the rest stays in the cradle. It replaces a rack of five dumbbells in the space of a shoebox.",
    features: ["4, 8, 12, 16 and 20 kg", "Steel plates, rubber coated", "Storage cradle included", "Knurled grip handle"],
    stock: 6
  },
  {
    id: "pocket-power-bank",
    name: "Pocket Power Bank 20,000 mAh",
    category: "Electronics",
    price: 1150,
    wasPrice: 1350,
    rating: 4.5,
    reviews: 302,
    art: "powerbank",
    tone: ["#eee7d8", "#ddd0b8"],
    blurb: "Enough for four phone charges, with a small screen showing what is left.",
    description:
      "A 20,000 mAh pack that fits in a jacket pocket. The display shows the exact percentage instead of four guessing lights, and pass-through charging means you can charge it and your phone from one socket.",
    features: ["20,000 mAh capacity", "22.5W fast charge", "Digital percentage display", "Charges two devices at once"],
    stock: 21
  },
  {
    id: "cedar-cutting-board",
    name: "Cedar Cutting Board",
    category: "Home & Kitchen",
    price: 650,
    rating: 4.6,
    reviews: 121,
    art: "board",
    tone: ["#f4efe4", "#e2d4bd"],
    blurb: "End-grain cedar, 40 × 28 cm, with a juice groove and a hanging hole.",
    description:
      "End-grain cedar is gentle on knives and does not slide around the counter. One side has a juice groove for meat, the other is flat for vegetables and bread.",
    features: ["End-grain cedar", "40 × 28 × 3 cm", "Juice groove on one side", "Hand wash and oil occasionally"],
    stock: 18
  },
  {
    id: "linen-overshirt",
    name: "Linen Overshirt",
    category: "Fashion",
    price: 1290,
    rating: 4.2,
    reviews: 58,
    art: "shirt",
    tone: ["#f3f0e9", "#ddd8cb"],
    blurb: "A washed linen layer that works over a t-shirt or on its own.",
    description:
      "Loose through the body, straight through the sleeve, with two chest pockets that actually take a phone. Linen creases; that is what it does, and after a wash it softens instead of wearing out.",
    features: ["100% washed linen", "Two chest pockets", "Relaxed fit", "Machine wash cold"],
    stock: 11
  },
  {
    id: "cast-iron-skillet",
    name: "Cast Iron Skillet 26 cm",
    category: "Home & Kitchen",
    price: 1250,
    rating: 4.8,
    reviews: 265,
    art: "skillet",
    tone: ["#eae7dd", "#d5cfc0"],
    blurb: "Pre-seasoned cast iron that goes from the hob to the oven.",
    description:
      "The pan that outlives the kitchen. Pre-seasoned, ready to use, and better every time you cook with it. Heavy enough to hold heat through a steak, shallow enough to finish it in the oven.",
    features: ["26 cm cooking surface", "Pre-seasoned", "Oven safe to 260°C", "Works on induction"],
    stock: 15
  },
  {
    id: "studio-microphone",
    name: "Studio USB Microphone",
    category: "Electronics",
    price: 2400,
    rating: 4.3,
    reviews: 87,
    art: "microphone",
    tone: ["#f0e6dc", "#e0cdc0"],
    blurb: "A cardioid USB microphone for calls, voice-over and recording.",
    description:
      "Plug it in and record: no interface, no drivers. The cardioid pattern keeps the room out of the take, and the metal body sits on a desk without picking up every keystroke.",
    features: ["Cardioid condenser capsule", "24-bit / 96 kHz", "Headphone monitoring jack", "Mute button with LED"],
    stock: 9
  }
];
