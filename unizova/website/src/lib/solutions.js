// Our own software products, shown on the /solutions page with a live preview of each.
export const SOLUTIONS = [
  {
    id: 'one',
    name: 'Unizova One',
    title: 'One Software for 30+ Industries',
    url: 'https://unizova.com/one/login',
    sameOriginOnly: true,
    description:
      'A single business platform that adapts to your industry. From retail and services to manufacturing and healthcare, run sales, billing, inventory, staff and reports from one login.',
    features: ['30+ industries', 'Billing & inventory', 'Staff & customers', 'Reports & dashboards'],
  },
  {
    id: 'hrms',
    name: 'HRMS',
    title: 'Human Resource Management System',
    url: 'https://unizova.com/hrms/login',
    description:
      'Manage employees, attendance, leave, payroll and performance from one place. Built for growing teams that want HR work done faster and without paperwork.',
    features: ['Employee records', 'Attendance & leave', 'Payroll', 'Reports'],
  },
  {
    id: 'crm',
    name: 'CRM',
    title: 'Customer Relationship Management',
    url: 'https://unizova.com/crm/login',
    description:
      'Track leads, follow-ups and deals through the whole sales pipeline. Your team always knows who to call next and every customer conversation is in one place.',
    features: ['Lead tracking', 'Sales pipeline', 'Follow-up reminders', 'Customer history'],
  },
  {
    id: 'billing',
    name: 'Billing',
    title: 'Billing & Inventory Software',
    url: 'https://unizova.com/billing/login',
    sameOriginOnly: true,
    description:
      'Fast billing and stock control made for fashion stores and provision markets. Create bills in seconds, track stock and sizes, and see daily sales at a glance.',
    features: ['Fashion stores', 'Provision markets', 'Quick billing & GST', 'Stock management'],
  },
  {
    id: 'cafebilling',
    name: 'Cafe Billing',
    title: 'Cafe & Bakery Billing Software',
    url: 'https://unizova.com/cafebilling/',
    description:
      'A quick and simple POS for cafes, coffee shops and bakeries. Take orders, print bills and keep track of your menu and daily sales, even at the busiest hour.',
    features: ['Cafes & coffee shops', 'Bakeries', 'Fast order billing', 'Menu & sales reports'],
  },
  {
    id: 'cms',
    name: 'BuildPro',
    title: 'Construction & Interior ERP',
    url: 'https://unizova.com/cms/',
    description:
      'Run construction and interior projects end to end: sites, materials, labour, budgets and client billing, with a clear view of every project’s progress and cost.',
    features: ['Project tracking', 'Materials & stock', 'Labour & contractors', 'Budgets & billing'],
  },
  {
    id: 'resort',
    name: 'Resort',
    title: 'Resort Website & Room Booking Software',
    url: 'https://unizova.com/resort/',
    description:
      'A beautiful resort website with built-in room booking. Guests see your rooms, check availability and book online, while you manage bookings from one place.',
    features: ['Resort website', 'Online room booking', 'Room availability', 'Booking management'],
  },
  {
    id: 'aitrading',
    name: 'AI Trading',
    title: 'AI Crypto Trading Software',
    url: 'https://aitrading.unizova.com/',
    // This app blocks being framed by any site, so show a screenshot instead of a live preview.
    image: '/images/solutions/aitrading.jpg',
    description:
      'Crypto trading software with AI signals, risk controls, automated bots and backtesting, for exchanges such as Binance and Bybit. Try strategies in paper mode before going live. Trading involves risk and profits are not guaranteed.',
    features: ['AI trading signals', 'Risk engine & kill switch', 'Paper & live bots', 'Strategy backtesting'],
  },
];

// Page content for the banner and for search engines.
export const SOLUTIONS_PAGE = {
  title: 'Solutions',
  banner: {
    title: 'Our Solutions',
    image: '/images/banner/inner-header/unix-web-solutions-webdesigning.jpg',
    description: 'Ready-to-use software built by Unizova Technologies: Unizova One, HRMS, CRM, Billing, Cafe Billing, a Construction ERP, Resort Booking and AI Trading. Enquire for a live demo of any of them.',
  },
  seo: {
    title: 'Our Solutions: Unizova One, HRMS, CRM, Billing, Resort & Construction ERP | Unizova Technologies',
    description:
      'Explore software built by Unizova Technologies: Unizova One for 30+ industries, HRMS for HR and payroll, CRM for sales, Billing for retail stores, Cafe Billing, Resort booking, BuildPro construction ERP and AI Trading.',
  },
};
