// ─────────────────────────────────────────────────────────────────────────────
// Crumb & Co. — central product catalog.
// Edit prices / stock / copy here and the whole storefront (cards, 3D showroom,
// cart, checkout) updates automatically.
// ─────────────────────────────────────────────────────────────────────────────

export const CATEGORIES = [
  { id: 'cakes', label: 'Cakes', icon: 'cake', blurb: 'Celebration-worthy layers, baked at dawn.', tint: '#f7c8c8' },
  { id: 'bakery', label: 'Bakery', icon: 'croissant', blurb: 'Croissants, muffins & fresh bakes.', tint: '#f2d5a7' },
  { id: 'bread', label: 'Bread', icon: 'wheat', blurb: 'Loaves & garlic breads, still warm.', tint: '#ecd9b8' },
  { id: 'cookies', label: 'Cookies & Biscuits', icon: 'cookie', blurb: 'Crisp, buttery, dunk-approved.', tint: '#e3c39a' },
  { id: 'pastries', label: 'Pastries', icon: 'donut', blurb: 'Glazed, frosted & impossibly soft.', tint: '#f3b8d0' },
  { id: 'snacks', label: 'Snacks', icon: 'sandwich', blurb: 'Pizza, sandwiches & movie-night bites.', tint: '#f6c177' },
  { id: 'cold-drinks', label: 'Cold Drinks', icon: 'cup-soda', blurb: 'Fizzy favourites, properly chilled.', tint: '#a8d8f0' },
  { id: 'juices', label: 'Juices', icon: 'glass-water', blurb: 'Fruit juices for bright mornings.', tint: '#f9d976' },
  { id: 'oils', label: 'Cooking Oils', icon: 'droplets', blurb: 'Everyday cooking oils, family sizes.', tint: '#f4e2a1' },
  { id: 'dairy', label: 'Dairy Products', icon: 'milk', blurb: 'Milk, butter & cheese, farm-fresh.', tint: '#d8e6f5' },
  { id: 'grocery', label: 'Grocery Essentials', icon: 'shopping-basket', blurb: 'Flour, sugar, rice & pantry staples.', tint: '#d9e8c9' },
  { id: 'chocolates', label: 'Chocolates', icon: 'candy', blurb: 'Bars & chunks for sweet finishes.', tint: '#c9a189' },
];

export const PRODUCTS = [
  // ── Cakes ──────────────────────────────────────────────────────────────────
  {
    id: 'choco-truffle-cake', name: 'Chocolate Truffle Cake', model: 'cake-choco', category: 'cakes',
    price: 499, mrp: 599, weight: '500g', stock: 12, rating: 4.9, reviews: 412, badge: 'Bestseller',
    desc: 'Three layers of dark cocoa sponge wrapped in glossy truffle ganache, finished with cherries and chocolate curls.',
    benefits: ['Freshly baked', 'Rich chocolate flavour', 'Perfect for celebrations', 'Serves 6–8'],
    tint: '#e9c4a8',
  },
  {
    id: 'vanilla-bean-cake', name: 'Vanilla Bean Cake', model: 'cake-vanilla', category: 'cakes',
    price: 449, mrp: 0, weight: '500g', stock: 9, rating: 4.8, reviews: 286,
    desc: 'Light vanilla sponge with silky buttercream and a rainbow of festive sprinkles. A crowd-pleasing classic.',
    benefits: ['Freshly baked', 'Real vanilla aroma', 'Beautiful presentation', 'Serves 6–8'],
    tint: '#f5e6b8',
  },
  {
    id: 'strawberry-cloud-cake', name: 'Strawberry Cloud Cake', model: 'cake-strawberry', category: 'cakes',
    price: 529, mrp: 649, weight: '500g', stock: 3, rating: 4.8, reviews: 198, badge: 'Low stock',
    desc: 'Whipped strawberry cream, berry compote between soft layers, and fresh-cut strawberries on top.',
    benefits: ['Freshly prepared', 'Real strawberry taste', 'Perfect for celebrations', 'Serves 6–8'],
    tint: '#f6c3cf',
  },
  {
    id: 'black-forest-cake', name: 'Black Forest Cake', model: 'cake-forest', category: 'cakes',
    price: 549, mrp: 0, weight: '500g', stock: 7, rating: 4.9, reviews: 356,
    desc: 'Chocolate sponge, whipped cream and cherries — the timeless celebration cake, crowned with chocolate shavings.',
    benefits: ['Freshly baked', 'Cherry & chocolate layers', 'Perfect for celebrations', 'Serves 6–8'],
    tint: '#d8b4c8',
  },
  // ── Bakery ─────────────────────────────────────────────────────────────────
  {
    id: 'rainbow-cupcake', name: 'Rainbow Cupcake', model: 'cupcake', category: 'bakery',
    price: 89, mrp: 120, weight: '1 piece · 90g', stock: 24, rating: 4.7, reviews: 173,
    desc: 'Soft vanilla cupcake with a swirl of pastel buttercream and a cherry on top. Sold individually.',
    benefits: ['Freshly prepared', 'Great for snacks', 'Kids love it', 'Party-ready'],
    tint: '#f3c6dd',
  },
  {
    id: 'blueberry-muffin', name: 'Blueberry Muffin', model: 'muffin', category: 'bakery',
    price: 99, mrp: 0, weight: '1 piece · 110g', stock: 18, rating: 4.6, reviews: 121,
    desc: 'Golden muffin bursting with blueberries, with a tender crumb and a lightly crisped top.',
    benefits: ['Freshly baked', 'Real fruit pieces', 'Great with coffee', 'Breakfast favourite'],
    tint: '#c3b8e8',
  },
  {
    id: 'butter-croissant', name: 'Butter Croissant', model: 'croissant', category: 'bakery',
    price: 99, mrp: 129, weight: '1 piece · 80g', stock: 15, rating: 4.8, reviews: 264, badge: 'Baked hourly',
    desc: '27 flaky layers of golden, butter-rich pastry. Crisp outside, impossibly soft inside.',
    benefits: ['Freshly prepared', '27 buttery layers', 'Great for breakfast', 'Multiple flavour options'],
    tint: '#f2d5a7',
  },
  {
    id: 'fudge-brownie', name: 'Fudge Brownie', model: 'brownie', category: 'bakery',
    price: 119, mrp: 0, weight: '1 piece · 100g', stock: 20, rating: 4.7, reviews: 142,
    desc: 'Dense, dark and deeply chocolatey with a crackly top and toasted nut crunch in every bite.',
    benefits: ['Rich chocolate flavour', 'Freshly baked', 'Great for snacks', 'Pairs with ice cream'],
    tint: '#cfa98d',
  },
  // ── Bread ──────────────────────────────────────────────────────────────────
  {
    id: 'multigrain-bread', name: 'Multigrain Bread Loaf', model: 'bread', category: 'bread',
    price: 79, mrp: 95, weight: '400g loaf', stock: 22, rating: 4.6, reviews: 98,
    desc: 'Hearty whole-grain loaf with seeds and a golden crust — sliced thick for toast and sandwiches.',
    benefits: ['Freshly baked daily', 'Seeded & wholesome', 'Sliced for convenience', 'Freezer-friendly'],
    tint: '#ecd9b8',
  },
  {
    id: 'cheesy-garlic-bread', name: 'Cheesy Garlic Bread', model: 'garlic-bread', category: 'bread',
    price: 179, mrp: 0, weight: '2 pieces · 250g', stock: 10, rating: 4.8, reviews: 187,
    desc: 'Toasted loaf brushed with garlic butter, blanketed in melted cheese and herbs.',
    benefits: ['Freshly prepared', 'Ready in minutes', 'Perfect with pasta & soup', 'Serves 2–3'],
    tint: '#f0dc9e',
  },
  // ── Cookies ────────────────────────────────────────────────────────────────
  {
    id: 'choc-chip-cookies', name: 'Chocolate Chip Cookies', model: 'cookies', category: 'cookies',
    price: 149, mrp: 185, weight: '200g · 8 pieces', stock: 30, rating: 4.8, reviews: 321, badge: 'Bestseller',
    desc: 'Crisp edges, chewy centres and plenty of chocolate chips — baked in small batches.',
    benefits: ['Freshly baked', 'Loaded chocolate chips', 'Resealable pack', 'Tea-time favourite'],
    tint: '#e3c39a',
  },
  // ── Pastries ───────────────────────────────────────────────────────────────
  {
    id: 'glazed-donut', name: 'Strawberry Glazed Donut', model: 'donut', category: 'pastries',
    price: 60, mrp: 80, weight: '1 piece · 70g', stock: 28, rating: 4.6, reviews: 154,
    desc: 'Pillowy fried dough dipped in glossy strawberry glaze with rainbow sprinkles.',
    benefits: ['Freshly prepared', 'Soft & fluffy', 'Great for snacks', 'Kids love it'],
    tint: '#f6b8cc',
  },
  // ── Snacks / savoury ───────────────────────────────────────────────────────
  {
    id: 'margherita-pizza', name: 'Margherita Pizza', model: 'pizza', category: 'snacks',
    price: 299, mrp: 349, weight: '8-inch · 300g', stock: 6, rating: 4.7, reviews: 203,
    desc: 'Hand-stretched crust, tangy tomato sauce, a generous blanket of mozzarella and fresh basil.',
    benefits: ['Freshly prepared', 'Real mozzarella', 'Oven-ready in 12 min', 'Serves 2'],
    tint: '#f6c177',
  },
  {
    id: 'club-sandwich', name: 'Veg Club Sandwich', model: 'sandwich', category: 'snacks',
    price: 149, mrp: 0, weight: '1 sandwich · 220g', stock: 14, rating: 4.5, reviews: 87,
    desc: 'Triple-decker with mint chutney, crunchy veggies and cheese — made fresh to order.',
    benefits: ['Made fresh daily', 'Crunchy vegetables', 'Great for lunch', 'Chutney included'],
    tint: '#cfe0b3',
  },
  {
    id: 'potato-chips', name: 'Classic Potato Chips', model: 'chips', category: 'snacks',
    price: 30, mrp: 0, weight: '60g pack', stock: 60, rating: 4.4, reviews: 412,
    desc: 'Golden, crispy potato chips with a light salt dusting. Movie nights sorted.',
    benefits: ['Extra crunchy', 'Family movie-night pack', 'Resealable freshness', 'No compromise on flavour'],
    tint: '#f9d976',
  },
  // ── Cold drinks & juices ───────────────────────────────────────────────────
  {
    id: 'cola-bottle', name: 'Classic Cola', model: 'soda-bottle', category: 'cold-drinks',
    price: 45, mrp: 0, weight: '750ml bottle', stock: 48, rating: 4.5, reviews: 530,
    desc: 'The original fizzy cola — bold, refreshing and best served ice-cold.',
    benefits: ['Refreshing beverage', 'Convenient 750ml bottle', 'Best served chilled', 'Party pack'],
    tint: '#a8d8f0',
  },
  {
    id: 'lemon-fizz-can', name: 'Lemon Fizz Can', model: 'soda-can', category: 'cold-drinks',
    price: 40, mrp: 50, weight: '300ml can', stock: 55, rating: 4.6, reviews: 289,
    desc: 'Zesty lemon sparkle in a sleek can. Crisp, citrusy and endlessly refreshing.',
    benefits: ['Refreshing beverage', 'Handy single-serve can', 'Multiple flavours available', 'Best served chilled'],
    tint: '#cfe8b8',
  },
  {
    id: 'mango-juice', name: 'Alphonso Mango Juice', model: 'juice', category: 'juices',
    price: 120, mrp: 140, weight: '1 litre pack', stock: 26, rating: 4.7, reviews: 176,
    desc: 'Thick, golden mango juice made from Alphonso mangoes — pure summer in a glass.',
    benefits: ['Real mango pulp taste', 'Family-size 1 litre pack', 'No added colour', 'Tastes like summer'],
    tint: '#fbd38d',
  },
  // ── Cooking oils ───────────────────────────────────────────────────────────
  {
    id: 'sunflower-oil', name: 'Sunflower Cooking Oil', model: 'oil-sunflower', category: 'oils',
    price: 180, mrp: 210, weight: '1 litre bottle', stock: 40, rating: 4.6, reviews: 608, badge: 'Everyday essential',
    desc: 'Light, neutral sunflower oil for everyday cooking, frying and baking.',
    benefits: ['Suitable for everyday cooking', 'Convenient 1L bottle', 'Multiple size options', 'Light & neutral taste'],
    tint: '#f4e2a1',
  },
  {
    id: 'mustard-oil', name: 'Cold-Pressed Mustard Oil', model: 'oil-mustard', category: 'oils',
    price: 210, mrp: 0, weight: '1 litre bottle', stock: 33, rating: 4.7, reviews: 294,
    desc: 'Pungent, traditional kachhi ghani mustard oil — the soul of Indian tadka and pickles.',
    benefits: ['Traditional cold-pressed style', 'Bold authentic flavour', 'Great for tadka & pickles', 'Convenient bottle'],
    tint: '#eec27a',
  },
  // ── Dairy ──────────────────────────────────────────────────────────────────
  {
    id: 'full-cream-milk', name: 'Full Cream Milk', model: 'milk', category: 'dairy',
    price: 66, mrp: 68, weight: '1 litre carton', stock: 45, rating: 4.6, reviews: 720,
    desc: 'Rich, creamy toned milk in a stay-fresh carton. Perfect for chai, coffee and cereal.',
    benefits: ['Farm-fresh source', 'Stay-fresh carton', 'Great for chai & coffee', 'Daily essential'],
    tint: '#d8e6f5',
  },
  {
    id: 'salted-butter', name: 'Salted Butter', model: 'butter', category: 'dairy',
    price: 275, mrp: 0, weight: '500g pack', stock: 19, rating: 4.8, reviews: 233,
    desc: 'Creamy salted butter for toast, baking and everything in between.',
    benefits: ['Creamy & rich', 'Baking friendly', 'Family-size 500g pack', 'Chilled delivery'],
    tint: '#f7e7a1',
  },
  {
    id: 'cheese-block', name: 'Processed Cheese Block', model: 'cheese', category: 'dairy',
    price: 145, mrp: 165, weight: '200g block', stock: 21, rating: 4.5, reviews: 167,
    desc: 'Smooth, melt-friendly cheese block for sandwiches, pasta and midnight maggi upgrades.',
    benefits: ['Melts beautifully', 'Convenient block format', 'Kid-approved taste', 'Chilled delivery'],
    tint: '#f9e29c',
  },
  // ── Grocery essentials ─────────────────────────────────────────────────────
  {
    id: 'refined-flour', name: 'Refined Flour (Maida)', model: 'flour', category: 'grocery',
    price: 240, mrp: 275, weight: '5kg bag', stock: 17, rating: 4.5, reviews: 342,
    desc: 'Fine, versatile refined flour for rotis, parathas, bakes and everything homemade.',
    benefits: ['Suitable for everyday cooking', 'Convenient 5kg bag', 'Smooth fine texture', 'Pantry essential'],
    tint: '#e8ddc9',
  },
  {
    id: 'sugar', name: 'Refined Sugar', model: 'sugar', category: 'grocery',
    price: 45, mrp: 0, weight: '1kg pack', stock: 80, rating: 4.6, reviews: 455,
    desc: 'Pure, free-flowing refined sugar crystals for chai, baking and mithaas.',
    benefits: ['Pure & free-flowing', 'Daily essential', 'Convenient 1kg pack', 'For chai to desserts'],
    tint: '#eef3f7',
  },
  {
    id: 'basmati-rice', name: 'Aged Basmati Rice', model: 'rice', category: 'grocery',
    price: 549, mrp: 649, weight: '5kg bag', stock: 12, rating: 4.8, reviews: 268, badge: 'Premium',
    desc: 'Long-grain aged basmati with a delicate aroma — fluffy biryani and pulao, every single time.',
    benefits: ['Aged for aroma', 'Extra-long grains', 'Family-size 5kg bag', 'Biriyani-ready'],
    tint: '#d9e8c9',
  },
  // ── Chocolates ─────────────────────────────────────────────────────────────
  {
    id: 'dark-chocolate-bar', name: 'Dark Chocolate Bar 70%', model: 'chocolate-bar', category: 'chocolates',
    price: 120, mrp: 150, weight: '150g bar', stock: 38, rating: 4.7, reviews: 199,
    desc: '70% dark chocolate bar with deep cocoa notes and a satisfying snap.',
    benefits: ['70% rich cocoa', 'No-compromise flavour', 'Great for baking & snacking', 'Premium gift-ready pack'],
    tint: '#c9a189',
  },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const formatINR = (n) => '₹' + Number(n).toLocaleString('en-IN');

export const BENEFIT_STORIES = {
  cakes: {
    title: 'Cakes that steal the party',
    tag: 'From our ovens, daily',
    imageModel: 'cake-choco',
    points: [
      { icon: 'flame', title: 'Freshly baked', text: 'Sponges baked every morning, never frozen in transit.' },
      { icon: 'sparkles', title: 'Rich flavour', text: 'Real chocolate, vanilla bean and fruit — taste the difference.' },
      { icon: 'party-popper', title: 'Perfect for celebrations', text: 'Birthdays, anniversaries or Tuesday. All excuses welcome.' },
      { icon: 'cake', title: 'Beautiful presentation', text: 'Hand-finished by our decorators, boxed like a gift.' },
    ],
  },
  bakery: {
    title: 'Bakery, warm from the oven',
    tag: 'Small batches, big aroma',
    imageModel: 'croissant',
    points: [
      { icon: 'flame', title: 'Delicious taste', text: 'Buttery layers and gentle sweetness in every bite.' },
      { icon: 'sunrise', title: 'Freshly prepared', text: 'Croissants and muffins refreshed through the day.' },
      { icon: 'coffee', title: 'Great for snacks', text: 'Made for chai-time, desk breaks and slow Sundays.' },
      { icon: 'palette', title: 'Multiple flavour options', text: 'From blueberry muffins to fudge brownies — mix and match.' },
    ],
  },
  oils: {
    title: 'Oils for every kitchen',
    tag: 'Pantry staples, honest prices',
    imageModel: 'oil-sunflower',
    points: [
      { icon: 'chef-hat', title: 'Suitable for everyday cooking', text: 'From morning tadka to weekend fry-ups.' },
      { icon: 'package', title: 'Convenient packaging', text: 'Spill-proof bottles that pour clean and store easy.' },
      { icon: 'ruler', title: 'Multiple size options', text: '1 litre for singles, family packs for big kitchens.' },
      { icon: 'leaf', title: 'Pick your flavour base', text: 'Neutral sunflower or bold cold-pressed mustard.' },
    ],
  },
  drinks: {
    title: 'Cold drinks, properly chilled',
    tag: 'Fizz for every mood',
    imageModel: 'soda-bottle',
    points: [
      { icon: 'snowflake', title: 'Refreshing beverages', text: 'Delivered cold-ready, best served ice-cold.' },
      { icon: 'layers', title: 'Multiple flavours', text: 'Classic cola, zesty lemon and more in the fridge.' },
      { icon: 'glass-water', title: 'Bottle & can sizes', text: '750ml shares, 300ml cans for on-the-go.' },
      { icon: 'party-popper', title: 'Party friendly', text: 'Stock the crate before guests arrive.' },
    ],
  },
  dairy: {
    title: 'Dairy, farm-fresh daily',
    tag: 'Chilled doorstep delivery',
    imageModel: 'milk',
    points: [
      { icon: 'milk', title: 'Fresh every morning', text: 'Milk cartons with dates checked twice.' },
      { icon: 'package-check', title: 'Sealed & chilled', text: 'Cold-chain packs from shelf to your door.' },
      { icon: 'croissant', title: 'Butter & cheese too', text: 'Everything your breakfast board needs.' },
      { icon: 'calendar-check', title: 'Daily essential', text: 'Add to your regular list and never run dry.' },
    ],
  },
};
