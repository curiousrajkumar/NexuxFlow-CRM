const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Lead = require('./models/Lead');

dotenv.config();

const SAMPLE_LEADS = [
  {
    name: 'Aarav Patel',
    email: 'aarav.patel@techvista.in',
    phone: '+91 98250 11223',
    company: 'TechVista Solutions',
    service: 'E-Commerce',
    source: 'Website',
    status: 'New',
    nextFollowUpDate: new Date(),
    note: 'Requested quote for custom e-commerce website.',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@sharmabakers.com',
    phone: '+91 98980 44556',
    company: 'Sharma Bakers',
    service: 'Social Media',
    source: 'Social Media',
    status: 'Contacted',
    nextFollowUpDate: new Date(Date.now() + 86400000),
    note: 'Interested in Meta Ads + Shopify store.',
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan@mehtalogistics.in',
    phone: '+91 97123 77889',
    company: 'Mehta Logistics',
    service: 'CRM / Software',
    source: 'Referral',
    status: 'Qualified',
    nextFollowUpDate: new Date(),
    note: 'Needs internal HRM and fleet tracking portal.',
  },
  {
    name: 'Neha Desai',
    email: 'neha@desaijewels.com',
    phone: '+91 99099 33445',
    company: 'Desai Jewels',
    service: 'SEO',
    source: 'Website',
    status: 'Converted',
    nextFollowUpDate: null,
    note: 'Signed annual SEO + website maintenance retainer.',
  },
  {
    name: 'Vikram Joshi',
    email: 'vikram@joshifitness.in',
    phone: '+91 98765 66778',
    company: 'Joshi Fitness',
    service: 'Web Development',
    source: 'Cold Call',
    status: 'Lost',
    nextFollowUpDate: null,
    note: 'Postponed website redesign to next quarter.',
  },
  {
    name: 'Sneha Kulkarni',
    email: 'sneha@kulkarniedu.org',
    phone: '+91 98220 55667',
    company: 'Kulkarni Academy',
    service: 'Web Development',
    source: 'Referral',
    status: 'Converted',
    nextFollowUpDate: null,
    note: 'Delivered student admission portal.',
  },
  {
    name: 'Karan Malhotra',
    email: 'karan@malhotrarealty.com',
    phone: '+91 98111 22334',
    company: 'Malhotra Realty',
    service: 'CRM / Software',
    source: 'Social Media',
    status: 'Qualified',
    nextFollowUpDate: new Date(Date.now() + 2 * 86400000),
    note: 'Sent CRM proposal; awaiting final approval.',
  },
  {
    name: 'Ananya Verma',
    email: 'ananya@vermaexports.in',
    phone: '+91 99200 88990',
    company: 'Verma Exports',
    service: 'E-Commerce',
    source: 'Website',
    status: 'New',
    nextFollowUpDate: new Date(),
    note: 'Inquired about B2B catalog website.',
  },
];

const seedData = async () => {
  try {
    await connectDB();

    let demoUser = await User.findOne({ email: 'demo@amakcrm.com' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Demo Admin',
        email: 'demo@amakcrm.com',
        password: 'password123',
        role: 'admin',
      });
    }

    await Lead.deleteMany({ createdBy: demoUser._id });

    const leadsToInsert = SAMPLE_LEADS.map(({ note, ...rest }) => ({
      ...rest,
      createdBy: demoUser._id,
      notes: note ? [{ text: note, createdBy: demoUser._id }] : [],
    }));

    await Lead.insertMany(leadsToInsert);
    console.log(`Seeded ${leadsToInsert.length} leads for demo@amakcrm.com (password: password123)`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
