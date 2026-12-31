/**
 * PLACEHOLDER CONTENT: every personal detail on the site comes from this file.
 * Replace the values below with the engineer's real details before launch.
 */
export const site = {
  name: 'Muhammad Bilal',
  brand: 'Bilal Electrical Engineering',
  shortBrand: 'Bilal EE',
  title: 'Electrical engineer for power, electronics and controls',
  headline: 'Power, circuits and controls, designed to work the first time they are switched on.',
  bio: 'Independent electrical engineer with 14 years across power distribution, embedded electronics and industrial controls. I take projects from a rough requirement to finished drawings, tested boards and commissioned panels, and I stay with you until it runs.',
  availability: 'Booking projects from February 2027',
  location: 'Austin, Texas · working across the US',
  email: 'hello@example.com',
  phone: '+1 (512) 555-0142',
  phoneHref: 'tel:+15125550142',
  bookingUrl: 'https://cal.com/your-handle/intro-call',
  linkedin: 'https://www.linkedin.com/in/your-handle',
  github: 'https://github.com/your-handle',
  responseTime: 'Replies within one business day',
  stats: [
    { value: '120+', label: 'Projects delivered' },
    { value: '14', label: 'Years in practice' },
  ],
  credentialsList: [
    { label: 'IPC CID+', detail: 'Certified PCB designer' },
    { label: 'NABCEP PV', detail: 'Solar design associate' },
    { label: 'OSHA 30', detail: 'Construction safety' },
  ],
  industries: ['Commercial buildings', 'Manufacturing', 'Solar & storage', 'Consumer hardware', 'Water utilities', 'EV charging'],
  about: {
    intro:
      'I started out designing switchboards for a regional contractor, moved into product electronics at a hardware start-up, and have run my own practice since 2019. That mix is the point: I can read a site from the utility meter down to the microcontroller, so the parts of your project that usually fall between two specialists do not fall through.',
    principles: [
      { title: 'Calculations before drawings', body: 'Every design starts from load, fault and thermal numbers you can check, not from a template.' },
      { title: 'One accountable engineer', body: 'You talk to the person doing the work, from first call to commissioning.' },
      { title: 'Tested, not assumed', body: 'Boards are brought up on the bench and panels are checked against a written test plan before handoff.' },
      { title: 'Documents you can use', body: 'You get native files, a bill of materials and notes a future engineer can follow.' },
    ],
    timeline: [
      { years: '2019 – now', title: 'Principal engineer', org: 'Bilal Electrical Engineering', body: 'Independent practice: power, electronics and controls for owners, contractors and product teams.' },
      { years: '2015 – 2019', title: 'Senior hardware engineer', org: 'Example hardware start-up', body: 'Led board design and bring-up for a connected-device product line from prototype to volume.' },
      { years: '2012 – 2015', title: 'Electrical designer', org: 'Example engineering contractor', body: 'Designed distribution, lighting and life-safety systems for commercial buildings.' },
    ],
    education: { degree: 'B.S. Electrical Engineering', school: 'Example University', years: '2008 – 2012' },
  },
};

export type Site = typeof site;
