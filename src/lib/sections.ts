import type { Section } from './types';

/** Content model shared with rest-wordpress (meta rest_<key>) and rest-drupal (field_<type>_<key>). */
export const SECTIONS: Section[] = [
  {
    path: 'locations', type: 'rest_venue', label: 'Our locations', singular: 'Location', schema: 'Restaurant',
    intro: 'Our restaurants, bars and cafés.',
    fields: {
      kind: { label: 'Kind', type: 'select', options: { Restaurant: 'Restaurant', BarOrPub: 'Bar or pub', CafeOrCoffeeShop: 'Café', Winery: 'Wine bar', FastFoodRestaurant: 'Fast casual', Bakery: 'Bakery', Brewery: 'Brewery or taproom', IceCreamShop: 'Ice cream or dessert shop' } },
      tagline: { label: 'Tagline', type: 'text' },
      cuisine: { label: 'Cuisine', type: 'text' },
      price_range: { label: 'Price range', type: 'text' },
      address: { label: 'Address', type: 'textarea' },
      hours: { label: 'Hours', type: 'textarea' },
      accessibility: { label: 'Accessibility', type: 'textarea' },
      phone: { label: 'Phone', type: 'tel' },
      email: { label: 'Email', type: 'email' },
      map_url: { label: 'Map', type: 'url' },
      video_url: { label: 'Video', type: 'url' },
      instagram: { label: 'Instagram', type: 'url' },
      facebook: { label: 'Facebook', type: 'url' },
      // rest_ordering: own ordering first, then marketplaces.
      order_online: { label: 'Order online', type: 'url' },
      order_doordash: { label: 'DoorDash', type: 'url' },
      order_ubereats: { label: 'Uber Eats', type: 'url' },
      order_grubhub: { label: 'Grubhub', type: 'url' },
      order_catering: { label: 'Catering orders', type: 'url' },
      pickup_hours: { label: 'Pickup hours', type: 'textarea' },
      curbside: { label: 'Curbside pickup', type: 'checkbox' },
      delivery_note: { label: 'Delivery note', type: 'text' },
      booking_url: { label: 'Reservations', type: 'url' },
      waitlist_url: { label: 'Waitlist', type: 'url' },
      booking_embed: { label: 'Booking widget', type: 'url' },
      order_embed: { label: 'Ordering widget', type: 'url' },
      // rest_reviews
      review_google: { label: 'Google reviews', type: 'url' },
      review_yelp: { label: 'Yelp', type: 'url' },
      review_tripadvisor: { label: 'Tripadvisor', type: 'url' },
      review_opentable: { label: 'OpenTable', type: 'url' },
    },
  },
  {
    path: 'menu', type: 'rest_menu', label: 'Menu', singular: 'Menu', schema: 'Menu',
    intro: 'Current food and drink menus.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      kind: { label: 'Kind', type: 'select', options: { a_la_carte: 'Menu', brunch: 'Brunch', lunch: 'Lunch', dinner: 'Dinner', happy_hour: 'Happy hour', kids: 'Kids', dessert: 'Dessert', daily: "Today's specials", drinks: 'Drinks', seasonal: 'Seasonal', group: 'Group and event menu', catering: 'Catering' } },
      served: { label: 'Served', type: 'text' },
      file: { label: 'PDF', type: 'attachment' },
      valid_from: { label: 'Valid from', type: 'date' },
      valid_to: { label: 'Valid to', type: 'date' },
    },
  },
  {
    path: 'gift-cards', type: 'rest_voucher', label: 'Gift cards', singular: 'Gift card', schema: 'Offer',
    intro: 'Give a night out with us. eGift cards arrive by email.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      price: { label: 'Amount', type: 'text' },
      kind: { label: 'Kind', type: 'select', options: { egift: 'eGift card', physical: 'Physical card', both: 'eGift or physical', voucher: 'Experience voucher' } },
      validity: { label: 'Valid', type: 'text' },
      buy_url: { label: 'Buy online', type: 'url' },
      balance_url: { label: 'Check balance', type: 'url' },
    },
  },
  {
    path: 'catering', type: 'rest_catering', label: 'Catering', singular: 'Catering package', schema: 'Offer',
    intro: 'Trays and packages for offices, parties and events.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      serves: { label: 'Serves', type: 'text' },
      price: { label: 'Price', type: 'text' },
      minimum: { label: 'Minimum order', type: 'text' },
      lead_time: { label: 'Order ahead', type: 'text' },
      includes: { label: 'Includes', type: 'textarea' },
      allergens: { label: 'Allergens', type: 'text' },
      order_url: { label: 'Order online', type: 'url' },
    },
  },
  {
    path: 'private-events', type: 'rest_space', label: 'Private dining & events', singular: 'Private dining room', schema: 'EventVenue',
    intro: 'Private dining, buyouts and parties for up to 200 guests.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      capacity_seated: { label: 'Seated', type: 'number' },
      capacity_standing: { label: 'Standing', type: 'number' },
      area: { label: 'Size (sq ft)', type: 'number' },
      amenities: { label: 'Amenities', type: 'textarea' },
      price: { label: 'Price or minimum', type: 'text' },
      floorplan: { label: 'Floor plan', type: 'attachment' },
    },
  },
  {
    path: 'stay', type: 'rest_apartment', label: 'Stay with us', singular: 'Room', schema: 'Apartment',
    intro: 'Spend the night with us.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      guests: { label: 'Guests', type: 'number' },
      beds: { label: 'Beds', type: 'text' },
      area: { label: 'Size (sq ft)', type: 'number' },
      amenities: { label: 'Amenities', type: 'textarea' },
      price: { label: 'Price per night', type: 'text' },
      booking_url: { label: 'Book', type: 'url' },
    },
  },
  {
    path: 'dishes', type: 'rest_dish', label: 'Dishes', singular: 'Dish', schema: 'MenuItem', listed: false,
    intro: '',
    fields: {
      menu: { label: 'Menu', type: 'post' },
      section: { label: 'Section', type: 'text' },
      price: { label: 'Price', type: 'text' },
      portion: { label: 'Portion', type: 'text' },
      calories: { label: 'Calories', type: 'number' },
      allergens: { label: 'Allergens', type: 'text' },
      diet: { label: 'Diet', type: 'text' },
      raw: { label: 'Raw or undercooked', type: 'checkbox' },
      sodium: { label: 'Sodium (mg)', type: 'number' },
      fat: { label: 'Total fat (g)', type: 'number' },
      sat_fat: { label: 'Saturated fat (g)', type: 'number' },
      carbs: { label: 'Carbohydrates (g)', type: 'number' },
      sugars: { label: 'Sugars (g)', type: 'number' },
      protein: { label: 'Protein (g)', type: 'number' },
      weight: { label: 'Order', type: 'number' },
    },
  },
  {
    path: 'events', type: 'rest_event', label: 'Events', singular: 'Event', schema: 'Event',
    intro: 'Live music, wine dinners and trivia nights.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      start: { label: 'Starts', type: 'datetime' },
      end: { label: 'Ends', type: 'datetime' },
      price: { label: 'Price', type: 'text' },
      booking_url: { label: 'Tickets', type: 'url' },
    },
  },
  {
    path: 'reviews', type: 'rest_review', label: 'Guest quotes', singular: 'Guest quote', schema: 'Quotation', listed: false,
    intro: '',
    fields: {
      venue: { label: 'Location', type: 'post' },
      guest: { label: 'Guest', type: 'text' },
      source: { label: 'Source', type: 'text' },
      consent: { label: 'Consent to publish', type: 'checkbox' },
    },
  },
  {
    path: 'notices', type: 'rest_notice', label: 'Notices', singular: 'Notice', schema: 'OpeningHoursSpecification', listed: false,
    intro: '',
    fields: {
      venue: { label: 'Location', type: 'post' },
      from: { label: 'From', type: 'date' },
      to: { label: 'To', type: 'date' },
      closed: { label: 'Closed', type: 'checkbox' },
      opens: { label: 'Opens', type: 'text' },
      closes: { label: 'Closes', type: 'text' },
      banner: { label: 'Banner', type: 'checkbox' },
    },
  },
  {
    path: 'team', type: 'rest_person', label: 'Our team', singular: 'Team member', schema: 'Person',
    intro: 'The chefs and people behind the food.',
    fields: {
      role: { label: 'Role', type: 'text' },
      venue: { label: 'Location', type: 'post' },
      awards: { label: 'Awards and recognition', type: 'textarea' },
      instagram: { label: 'Instagram', type: 'url' },
      weight: { label: 'Order', type: 'number' },
    },
  },
  {
    path: 'faq', type: 'rest_faq', label: 'FAQ', singular: 'Question', schema: 'Question',
    intro: 'Parking, dress code, kids, dogs and other things guests ask.',
    fields: {
      topic: { label: 'Topic', type: 'text' },
      venue: { label: 'Location', type: 'post' },
      weight: { label: 'Order', type: 'number' },
    },
  },
  {
    path: 'press', type: 'rest_press', label: 'Press & awards', singular: 'Press mention', schema: 'CreativeWork',
    intro: 'What critics and guides say about us.',
    fields: {
      kind: { label: 'Kind', type: 'select', options: { press: 'Press mention', award: 'Award' } },
      outlet: { label: 'Publication or awarding body', type: 'text' },
      date: { label: 'Date', type: 'date' },
      url: { label: 'Read it', type: 'url' },
      venue: { label: 'Location', type: 'post' },
    },
  },
  {
    path: 'jobs', type: 'rest_job', label: 'Careers', singular: 'Job', schema: 'JobPosting',
    intro: 'We are hiring cooks, servers and more.',
    fields: {
      venue: { label: 'Location', type: 'post' },
      employment: { label: 'Type', type: 'select', options: { FULL_TIME: 'Full-time', PART_TIME: 'Part-time', TEMPORARY: 'Seasonal' } },
      pay: { label: 'Pay', type: 'text' },
      apply_email: { label: 'Apply to', type: 'email' },
      valid_through: { label: 'Until', type: 'date' },
    },
  },
];

export function section(path: string): Section {
  const s = SECTIONS.find((x) => x.path === path);
  if (!s) throw new Error(`Unknown section ${path}`);
  return s;
}

export function sectionByPath(path: string): Section | undefined {
  return SECTIONS.find((x) => x.path === path);
}
