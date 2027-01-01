// Seed data for the built-in mock backend. All demo accounts use the password below.

export const DEMO_PASSWORD = 'Password123!';

export const DEMO_ACCOUNTS = [
  { role: 'Customer', email: 'customer@turboeats.lk' },
  { role: 'Restaurant', email: 'owner@turboeats.lk' },
  { role: 'Delivery', email: 'driver@turboeats.lk' },
  { role: 'Admin', email: 'admin@turboeats.lk' }
];

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MENUS = {
  'Sri Lankan': [
    ['Chicken Rice & Curry', 'Steamed rice, chicken curry, dhal and three seasonal sides', 950, '🍛', 'Rice & Curry'],
    ['Fish Ambul Thiyal Rice', 'Sour fish curry with rice, pol sambol and mallum', 1050, '🍛', 'Rice & Curry'],
    ['Chicken Kottu', 'Chopped godamba roti stir-fried with chicken, egg and veg', 1100, '🥘', 'Kottu'],
    ['Cheese Kottu', 'Loaded with melted cheese and spicy gravy', 1250, '🥘', 'Kottu'],
    ['Egg Hoppers (2)', 'Crisp bowl-shaped hoppers with a soft egg centre', 420, '🍳', 'Hoppers'],
    ['Lamprais', 'Banana-leaf parcel of rice, meat curry, frikkadel and blachan', 1350, '🍱', 'Specials'],
    ['String Hopper Set', 'Ten string hoppers with dhal, sambol and kiri hodi', 780, '🍜', 'Specials'],
    ['Watalappan', 'Coconut custard with jaggery and cardamom', 450, '🍮', 'Desserts'],
    ['Iced Milo', 'Chilled chocolate malt drink', 380, '🥤', 'Drinks']
  ],
  Seafood: [
    ['Butter Garlic Prawns', 'Jumbo prawns sautéed in garlic butter', 2450, '🦐', 'Mains'],
    ['Grilled Seer Fish', 'Fresh seer steak with lemon herb butter and greens', 2200, '🐟', 'Mains'],
    ['Crab Curry', 'Lagoon crab in roasted Jaffna-style curry', 3200, '🦀', 'Mains'],
    ['Calamari Rings', 'Golden fried squid with tartare dip', 1650, '🦑', 'Starters'],
    ['Fish & Chips', 'Beer-battered fillet with thick-cut fries', 1450, '🍟', 'Mains'],
    ['Prawn Fried Rice', 'Wok-fried rice with prawns and egg', 1600, '🍚', 'Rice'],
    ['Lime Soda', 'Fresh lime with soda, sweet or salted', 350, '🍋', 'Drinks']
  ],
  Italian: [
    ['Margherita Pizza', 'San Marzano tomato, mozzarella and basil', 1800, '🍕', 'Pizza'],
    ['Pepperoni Pizza', 'Loaded with pepperoni and mozzarella', 2300, '🍕', 'Pizza'],
    ['Chicken Alfredo', 'Fettuccine in creamy parmesan sauce', 1950, '🍝', 'Pasta'],
    ['Beef Lasagne', 'Slow-cooked ragù between layers of pasta', 2100, '🍝', 'Pasta'],
    ['Garlic Bread', 'Toasted with garlic butter and herbs', 650, '🥖', 'Sides'],
    ['Caesar Salad', 'Cos lettuce, croutons, parmesan and dressing', 1250, '🥗', 'Sides'],
    ['Tiramisu', 'Espresso-soaked sponge with mascarpone', 950, '🍰', 'Desserts']
  ],
  Chinese: [
    ['Chicken Fried Rice', 'Wok-tossed rice with chicken, egg and spring onion', 1250, '🍚', 'Rice & Noodles'],
    ['Hakka Noodles', 'Stir-fried noodles with crunchy vegetables', 1300, '🍜', 'Rice & Noodles'],
    ['Devilled Chicken', 'Crispy chicken tossed in spicy chilli sauce', 1550, '🌶️', 'Mains'],
    ['Sweet & Sour Pork', 'Battered pork, pineapple and peppers', 1650, '🍖', 'Mains'],
    ['Spring Rolls (6)', 'Vegetable spring rolls with sweet chilli dip', 750, '🥟', 'Starters'],
    ['Chicken Dim Sum (6)', 'Steamed dumplings with soy dip', 1100, '🥟', 'Starters'],
    ['Wonton Soup', 'Pork wontons in clear ginger broth', 890, '🍲', 'Soups']
  ],
  Burgers: [
    ['Classic Beef Burger', 'Beef patty, cheddar, pickles and house sauce', 1450, '🍔', 'Burgers'],
    ['Crispy Chicken Burger', 'Buttermilk fried chicken with slaw', 1350, '🍔', 'Burgers'],
    ['Veggie Burger', 'Chickpea and beetroot patty with avocado', 1200, '🍔', 'Burgers'],
    ['Cheese Fries', 'Fries smothered in cheese sauce', 750, '🍟', 'Sides'],
    ['Onion Rings', 'Beer-battered and extra crunchy', 550, '🧅', 'Sides'],
    ['Loaded Wedges', 'Potato wedges with bacon, cheese and jalapeño', 850, '🥔', 'Sides'],
    ['Chocolate Shake', 'Thick chocolate milkshake', 690, '🥤', 'Drinks']
  ],
  Indian: [
    ['Chicken Dum Biryani', 'Slow-cooked basmati with spiced chicken and raita', 1650, '🍲', 'Biryani'],
    ['Mutton Biryani', 'Tender mutton layered with saffron rice', 2050, '🍲', 'Biryani'],
    ['Butter Chicken', 'Tandoori chicken in creamy tomato gravy', 1550, '🍛', 'Curries'],
    ['Dal Makhani', 'Slow-simmered black lentils with cream', 950, '🥣', 'Curries'],
    ['Paneer Tikka', 'Char-grilled cottage cheese with mint chutney', 1250, '🧀', 'Starters'],
    ['Garlic Naan', 'Tandoor-baked flatbread with garlic butter', 320, '🫓', 'Breads'],
    ['Mango Lassi', 'Chilled yoghurt and mango drink', 480, '🥭', 'Drinks']
  ],
  Healthy: [
    ['Grilled Chicken Bowl', 'Brown rice, grilled chicken, greens and tahini', 1550, '🥗', 'Bowls'],
    ['Quinoa Power Salad', 'Quinoa, roasted veg, chickpeas and lemon dressing', 1450, '🥗', 'Bowls'],
    ['Tofu Stir-fry', 'Tofu and seasonal vegetables in ginger-soy', 1350, '🥦', 'Bowls'],
    ['Avocado Toast', 'Sourdough, smashed avocado and poached egg', 990, '🥑', 'Breakfast'],
    ['Green Smoothie', 'Spinach, apple, cucumber and ginger', 750, '🥤', 'Drinks'],
    ['Fresh Fruit Bowl', 'Seasonal fruit with honey and mint', 850, '🍓', 'Snacks']
  ],
  Desserts: [
    ['Chocolate Lava Cake', 'Warm cake with a molten chocolate centre', 890, '🍫', 'Cakes'],
    ['Cheesecake Slice', 'New York style with berry compote', 950, '🍰', 'Cakes'],
    ['Ice Cream Sundae', 'Three scoops, hot fudge and nuts', 780, '🍨', 'Ice Cream'],
    ['Nutella Waffle', 'Belgian waffle with Nutella and banana', 1050, '🧇', 'Waffles'],
    ['Fudge Brownie', 'Rich and gooey, served warm', 550, '🍪', 'Bakes'],
    ['Iced Coffee', 'Cold brew over ice with milk', 620, '☕', 'Drinks']
  ]
};

const RESTAURANTS = [
  [
    'Spice Route Kitchen',
    'Sri Lankan',
    'Authentic home-style Sri Lankan rice & curry, kottu and hoppers.',
    '45 Galle Road, Bambalapitiya',
    6.8894,
    79.856,
    150,
    800,
    25
  ],
  [
    'Lagoon Grill',
    'Seafood',
    'Fresh catch of the day, grilled and curried the coastal way.',
    '12 Beach Road, Mount Lavinia',
    6.839,
    79.863,
    250,
    1500,
    35
  ],
  [
    'Pizza Forno',
    'Italian',
    'Wood-fired pizzas and hand-rolled pasta.',
    '88 Sri Jayawardenepura Mw, Rajagiriya',
    6.91,
    79.8917,
    200,
    1200,
    30
  ],
  ['Dragon Wok', 'Chinese', 'Smoky wok classics and handmade dim sum.', '23 Galle Road, Kollupitiya', 6.9106, 79.8493, 180, 1000, 25],
  [
    'Burger Barn',
    'Burgers',
    'Smash burgers, loaded fries and thick shakes.',
    '17 High Level Road, Nugegoda',
    6.8649,
    79.8997,
    150,
    900,
    20
  ],
  [
    'Curry Leaf Biryani House',
    'Indian',
    'Dum biryani and North Indian curries, slow cooked.',
    '9 Galle Road, Wellawatte',
    6.8747,
    79.8607,
    200,
    1000,
    30
  ],
  [
    'Green Bowl',
    'Healthy',
    'Nourishing bowls, salads and cold-pressed smoothies.',
    '31 Havelock Road, Havelock Town',
    6.884,
    79.872,
    200,
    900,
    25
  ],
  [
    'Sugar & Cream',
    'Desserts',
    'Cakes, waffles and ice cream to satisfy every craving.',
    '5 Parliament Road, Battaramulla',
    6.9,
    79.917,
    150,
    500,
    20
  ]
];

const OWNERS = [
  ['Ruwan', 'Jayasuriya', 'owner@turboeats.lk'],
  ['Chamari', 'Wickrama', 'owner2@turboeats.lk'],
  ['Marco', 'De Silva', 'owner3@turboeats.lk'],
  ['Li', 'Wei', 'owner4@turboeats.lk'],
  ['Shanaka', 'Gunawardena', 'owner5@turboeats.lk'],
  ['Farhan', 'Hameed', 'owner6@turboeats.lk'],
  ['Dinusha', 'Herath', 'owner7@turboeats.lk'],
  ['Ishara', 'Peiris', 'owner8@turboeats.lk']
];

const ADDRESSES = [
  ['Home', '24/3 Havelock Road', 'Colombo 05', 6.8905, 79.8688],
  ['Work', '100 Union Place', 'Colombo 02', 6.9219, 79.8577],
  ['Home', '15 Kirulapone Avenue', 'Colombo 06', 6.8792, 79.8778],
  ['Apartment', '77 Bauddhaloka Mawatha', 'Colombo 07', 6.9074, 79.8626],
  ['Home', '8 Temple Road', 'Mount Lavinia', 6.8318, 79.8654],
  ['Office', '200 Nawala Road', 'Rajagiriya', 6.9078, 79.8886]
];

const COMMENTS = [
  [5, 'Absolutely delicious and arrived piping hot. Will order again!'],
  [5, 'Great portions and the flavours were spot on.'],
  [4, 'Really good food, delivery took a little longer than expected.'],
  [4, 'Tasty and well packed. Would love more spice options.'],
  [5, 'Best in the area, consistently great.'],
  [3, 'Food was fine but a bit lukewarm on arrival.'],
  [4, 'Good value for money.'],
  [5, 'Fresh ingredients and friendly service.']
];

const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();
const MIN = 60000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export function createSeed() {
  const rand = rng(20260924);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const db = {
    users: [],
    restaurants: [],
    menu_items: [],
    categories: [],
    orders: [],
    reviews: [],
    addresses: [],
    favorites: [],
    promotions: []
  };

  const user = (id, first, last, email, type, extra = {}) => {
    const u = {
      id,
      first_name: first,
      last_name: last,
      email,
      password: DEMO_PASSWORD,
      phone_number: `+94 77 ${String(Math.floor(1000000 + rand() * 8999999)).replace(/(\d{3})(\d{4})/, '$1 $2')}`,
      user_type: type,
      status: 'active',
      profile_picture: null,
      created_at: iso((10 + Math.floor(rand() * 60)) * DAY),
      ...extra
    };
    db.users.push(u);
    return u;
  };

  user('u_admin', 'Admin', 'TurboEats', 'admin@turboeats.lk', 'admin');
  user('u_cust1', 'Nimali', 'Perera', 'customer@turboeats.lk', 'customer', { phone_number: '+94 77 123 4567' });
  user('u_cust2', 'Kasun', 'Silva', 'kasun@example.com', 'customer');
  user('u_cust3', 'Ayesha', 'Fernando', 'ayesha@example.com', 'customer');
  user('u_cust4', 'Thilina', 'Rajapaksa', 'thilina@example.com', 'customer');
  OWNERS.forEach(([f, l, e], i) => user(`u_owner${i + 1}`, f, l, e, 'restaurant_owner'));
  user('u_driver1', 'Tharindu', 'Bandara', 'driver@turboeats.lk', 'delivery_person', {
    is_online: true,
    vehicle_type: 'Motorbike',
    vehicle_number: 'BCD-1234',
    rating: 4.9
  });
  user('u_driver2', 'Dilshan', 'Rathnayake', 'driver2@turboeats.lk', 'delivery_person', {
    is_online: true,
    vehicle_type: 'Motorbike',
    vehicle_number: 'BEF-5521',
    rating: 4.7
  });
  user('u_driver3', 'Sajith', 'Kumara', 'driver3@turboeats.lk', 'delivery_person', {
    is_online: false,
    vehicle_type: 'Scooter',
    vehicle_number: 'CAB-9087',
    rating: 4.8
  });
  user('u_driver4', 'Nuwan', 'Pathirana', 'driver4@turboeats.lk', 'delivery_person', {
    status: 'pending',
    is_online: false,
    vehicle_type: 'Motorbike',
    vehicle_number: 'WP-KL-4410'
  });

  const cuisines = Object.keys(MENUS);
  cuisines.forEach((c) =>
    db.categories.push({
      id: `c_${c.toLowerCase().replace(/\W+/g, '')}`,
      name: c,
      emoji: {
        'Sri Lankan': '🍛',
        Seafood: '🦐',
        Italian: '🍕',
        Chinese: '🥡',
        Burgers: '🍔',
        Indian: '🍲',
        Healthy: '🥗',
        Desserts: '🍰'
      }[c]
    })
  );

  RESTAURANTS.forEach(([name, cuisine, description, address, latitude, longitude, delivery_fee, min_order, tmin], i) => {
    const id = `r${i + 1}`;
    db.restaurants.push({
      id,
      owner_id: `u_owner${i + 1}`,
      name,
      description,
      cuisine,
      address,
      city: 'Colombo',
      latitude,
      longitude,
      phone: `+94 11 2${String(300000 + Math.floor(rand() * 599999))}`,
      image_url: null,
      rating: 0,
      review_count: 0,
      delivery_fee,
      min_order,
      delivery_time_min: tmin,
      delivery_time_max: tmin + 10,
      is_open: i !== 5,
      opening_hours: '10:00 - 22:00',
      status: 'approved',
      created_at: iso((30 + i * 3) * DAY)
    });
    MENUS[cuisine].forEach(([iname, desc, price, emoji, category], j) => {
      db.menu_items.push({
        id: `m_${id}_${j + 1}`,
        restaurant_id: id,
        name: iname,
        description: desc,
        price,
        emoji,
        category,
        image_url: null,
        is_available: !(i === 0 && j === 3),
        is_popular: j < 2,
        created_at: iso(20 * DAY)
      });
    });
  });

  // A restaurant still waiting for admin approval
  user('u_owner9', 'Anoja', 'Weerasinghe', 'owner9@turboeats.lk', 'restaurant_owner');
  db.restaurants.push({
    id: 'r9',
    owner_id: 'u_owner9',
    name: 'Kottu Corner',
    cuisine: 'Sri Lankan',
    description: 'Late-night kottu specialists.',
    address: '61 Duplication Road, Kollupitiya',
    city: 'Colombo',
    latitude: 6.9122,
    longitude: 79.8531,
    phone: '+94 11 2555 019',
    image_url: null,
    rating: 0,
    review_count: 0,
    delivery_fee: 150,
    min_order: 700,
    delivery_time_min: 25,
    delivery_time_max: 35,
    is_open: true,
    opening_hours: '17:00 - 02:00',
    status: 'pending',
    created_at: iso(2 * DAY)
  });

  // Reviews (ratings are derived from these)
  const approved = db.restaurants.filter((r) => r.status === 'approved');
  const customers = db.users.filter((u) => u.user_type === 'customer');
  approved.forEach((r) => {
    const n = 4 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) {
      const [rating, comment] = pick(COMMENTS);
      const c = customers[k % customers.length];
      db.reviews.push({
        id: `rv_${r.id}_${k}`,
        restaurant_id: r.id,
        user_id: c.id,
        user_name: `${c.first_name} ${c.last_name[0]}.`,
        order_id: null,
        rating,
        comment,
        reply: k === 0 ? 'Thank you for the kind words - see you again soon!' : null,
        created_at: iso((1 + k * 3) * DAY)
      });
    }
    r.review_count = db.reviews.filter((v) => v.restaurant_id === r.id).length;
    r.rating =
      Math.round((db.reviews.filter((v) => v.restaurant_id === r.id).reduce((s, v) => s + v.rating, 0) / r.review_count) * 10) / 10;
  });

  // Saved addresses
  ADDRESSES.slice(0, 2).forEach(([label, line1, city, latitude, longitude], i) =>
    db.addresses.push({ id: `a_c1_${i}`, user_id: 'u_cust1', label, line1, city, latitude, longitude, is_default: i === 0 })
  );
  ['u_cust2', 'u_cust3', 'u_cust4'].forEach((uidv, i) => {
    const [label, line1, city, latitude, longitude] = ADDRESSES[i + 2];
    db.addresses.push({ id: `a_${uidv}`, user_id: uidv, label, line1, city, latitude, longitude, is_default: true });
  });
  db.favorites.push({ user_id: 'u_cust1', restaurant_id: 'r1' }, { user_id: 'u_cust1', restaurant_id: 'r5' });

  db.promotions.push(
    {
      id: 'p1',
      code: 'WELCOME10',
      description: '10% off your order (up to Rs. 500)',
      discount_type: 'percent',
      discount_value: 10,
      min_order: 1000,
      max_discount: 500,
      expires_at: iso(-60 * DAY),
      is_active: true,
      usage_count: 42
    },
    {
      id: 'p2',
      code: 'TURBO200',
      description: 'Rs. 200 off orders over Rs. 1,500',
      discount_type: 'fixed',
      discount_value: 200,
      min_order: 1500,
      max_discount: null,
      expires_at: iso(-30 * DAY),
      is_active: true,
      usage_count: 17
    },
    {
      id: 'p3',
      code: 'WEEKEND15',
      description: '15% off weekend orders (up to Rs. 700)',
      discount_type: 'percent',
      discount_value: 15,
      min_order: 2000,
      max_discount: 700,
      expires_at: iso(-14 * DAY),
      is_active: false,
      usage_count: 5
    }
  );

  // Orders ------------------------------------------------------------------
  const drivers = db.users.filter((u) => u.user_type === 'delivery_person' && u.status === 'active');
  let seq = 100200;
  const makeOrder = ({ customer, restaurant, status, createdAgo, driver = null, items, extra = {} }) => {
    const menu = db.menu_items.filter((m) => m.restaurant_id === restaurant.id && m.is_available);
    const lines = (
      items || Array.from({ length: 1 + Math.floor(rand() * 3) }, () => ({ item: pick(menu), quantity: 1 + Math.floor(rand() * 2) }))
    ).map(({ item, quantity }) => ({ menu_item_id: item.id, name: item.name, price: item.price, quantity, notes: '' }));
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const addr = db.addresses.find((a) => a.user_id === customer.id) || ADDRESSES[0];
    const created = Date.now() - createdAgo;
    const order = {
      id: `o_${seq}`,
      order_number: `TE-${seq}`,
      customer_id: customer.id,
      restaurant_id: restaurant.id,
      delivery_person_id: driver ? driver.id : null,
      status,
      items: lines,
      subtotal,
      delivery_fee: restaurant.delivery_fee,
      discount: 0,
      total: subtotal + restaurant.delivery_fee,
      promo_code: null,
      payment_method: rand() > 0.4 ? 'cash' : 'card',
      payment_status: status === 'delivered' ? 'paid' : 'pending',
      notes: '',
      delivery_address: { label: addr.label, line1: addr.line1, city: addr.city, latitude: addr.latitude, longitude: addr.longitude },
      created_at: new Date(created).toISOString(),
      timeline: { pending: new Date(created).toISOString() },
      ...extra
    };
    const order_ = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered'];
    const upto = order_.indexOf(status);
    for (let s = 1; s <= upto; s++) order.timeline[order_[s]] = new Date(created + s * 6 * MIN).toISOString();
    if (status === 'cancelled') order.timeline.cancelled = new Date(created + 4 * MIN).toISOString();
    if (driver) order.assigned_at = order.timeline.ready || new Date(created + 10 * MIN).toISOString();
    if (status === 'delivered') order.driver_earning = restaurant.delivery_fee;
    seq += 1;
    db.orders.push(order);
    return order;
  };

  // History across the last 14 days (drives the dashboards & charts)
  for (let d = 13; d >= 0; d--) {
    const count = 3 + Math.floor(rand() * 6);
    for (let k = 0; k < count; k++) {
      const restaurant = pick(approved);
      const customer = pick(customers);
      const cancelled = rand() < 0.08;
      makeOrder({
        customer,
        restaurant,
        status: cancelled ? 'cancelled' : 'delivered',
        createdAgo: d * DAY + Math.floor(rand() * 10) * HOUR + 2 * HOUR,
        driver: cancelled ? null : pick(drivers)
      });
    }
  }
  const [r1, , r3] = approved;
  const c1 = db.users.find((u) => u.id === 'u_cust1');
  const c2 = db.users.find((u) => u.id === 'u_cust2');
  const c3 = db.users.find((u) => u.id === 'u_cust3');
  const menuOf = (r) => db.menu_items.filter((m) => m.restaurant_id === r.id);

  // Live orders so every portal has something to work with on first launch
  makeOrder({
    customer: c2,
    restaurant: r1,
    status: 'pending',
    createdAgo: 2 * MIN,
    items: [
      { item: menuOf(r1)[0], quantity: 2 },
      { item: menuOf(r1)[2], quantity: 1 }
    ]
  });
  makeOrder({
    customer: c3,
    restaurant: r3,
    status: 'ready',
    createdAgo: 22 * MIN,
    items: [
      { item: menuOf(r3)[0], quantity: 1 },
      { item: menuOf(r3)[4], quantity: 1 }
    ]
  });
  makeOrder({
    customer: c1,
    restaurant: r1,
    status: 'preparing',
    createdAgo: 12 * MIN,
    items: [
      { item: menuOf(r1)[1], quantity: 1 },
      { item: menuOf(r1)[7], quantity: 2 }
    ]
  });
  const enRoute = makeOrder({
    customer: c1,
    restaurant: db.restaurants[3],
    status: 'picked_up',
    createdAgo: 25 * MIN,
    driver: db.users.find((u) => u.id === 'u_driver1'),
    items: [
      { item: menuOf(db.restaurants[3])[0], quantity: 1 },
      { item: menuOf(db.restaurants[3])[4], quantity: 1 }
    ]
  });
  enRoute.timeline.picked_up = iso(45 * 1000);
  enRoute.picked_up_at = enRoute.timeline.picked_up;

  return db;
}
