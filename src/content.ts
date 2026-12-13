export const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'events', label: 'Events' },
  { id: 'members', label: 'Members' },
  { id: 'committees', label: 'Committees' },
  { id: 'contact', label: 'Contact Us' },
] as const

export type SectionId = (typeof navigation)[number]['id']

export interface ClubInformation {
  name: string
  introduction: string
  mission: string
  vision: string
  email?: string
  institution?: string
  address?: string
  channels: { label: string; url: string }[]
  recruitingUrl?: string
  privacyUrl?: string
}

export const club: ClubInformation = {
  name: 'NEXUS',
  introduction: 'We are a student-led community drawn together by the questions that keep us looking up. NEXUS brings astronomy, computing, aerospace engineering and hands-on experimentation into the same room.',
  mission: 'Create opportunities for students to observe, build and experiment together, and share what they learn along the way.',
  vision: 'Make space science and technology accessible to curious students across disciplines.',
  channels: [],
}

export const disciplines = [
  { name: 'Astronomy', position: [50, 12], description: 'Observe the night sky and learn to read the patterns above us.' },
  { name: 'Astrophysics', position: [79, 26], description: 'Use physics to ask how stars, galaxies and the universe evolve.' },
  { name: 'Space Technology', position: [85, 56], description: 'Explore spacecraft, sensors and the systems that make missions possible.' },
  { name: 'Robotics', position: [65, 82], description: 'Prototype autonomous machines for exploration and experimentation.' },
  { name: 'Computer Science', position: [34, 82], description: 'Write software to model, measure and understand complex systems.' },
  { name: 'Aerospace Engineering', position: [15, 56], description: 'Study the mechanics that move vehicles through air and space.' },
  { name: 'Research and Innovation', position: [21, 26], description: 'Turn open questions into experiments, prototypes and shared findings.' },
] as const

export const eventCategories = ['Workshops', 'Stargazing Sessions', 'Technical Competitions', 'Guest Lectures'] as const
type EventCategory = (typeof eventCategories)[number]

export interface ClubEvent {
  id: string
  title: string
  category: EventCategory
  status: 'upcoming' | 'past' | 'preview'
  image: string
  alt: string
  summary: string
  description: string
  featured?: boolean
  startsAt?: string
  endsAt?: string
  timeZone?: string
  venue?: string
  schedule?: string[]
  eligibility?: string
  organizers?: string
  contact?: string
  registrationUrl?: string
  gallery?: { src: string; alt: string }[]
}

export const events: ClubEvent[] = [
  {
    id: 'night-sky', title: 'Under the Night Sky', category: 'Stargazing Sessions', status: 'preview', featured: true,
    image: '/images/stargazing.webp', alt: 'Illustration of a telescope under the Milky Way',
    summary: 'An introduction to navigating the night sky, setting up a telescope and making your first observations.',
    description: 'Learn to orient yourself with a star chart, set up a telescope and make an observation log you can use on your next clear night.',
    eligibility: 'Designed for beginners.',
    schedule: ['Introduction to star charts', 'Telescope setup and alignment', 'Guided observation and field notes'],
  },
  {
    id: 'rover', title: 'Build a Lunar Rover', category: 'Workshops', status: 'preview',
    image: '/images/robotics.webp', alt: 'Illustration of a rover prototype on rocky terrain',
    summary: 'Work in small teams to design a rover that can navigate a simulated lunar surface.',
    description: 'Sketch a chassis, choose a drive arrangement and test a prototype over a short obstacle course. The session introduces the trade-offs between traction, stability and power.',
    eligibility: 'Designed for students interested in building and testing a prototype.',
    schedule: ['Rover design challenge', 'Team prototyping', 'Test runs and design review'],
  },
  {
    id: 'light', title: 'Light From Distant Worlds', category: 'Guest Lectures', status: 'preview',
    image: '/images/spectra.webp', alt: 'Illustration of filaments of gas in a distant nebula',
    summary: 'Explore how astronomers use light to learn what stars and exoplanet atmospheres are made of.',
    description: 'See how the lines in a spectrum can reveal the presence of different elements and molecules, then look at what those clues can tell us about worlds we cannot visit.',
    eligibility: 'Designed for a general student audience.',
    schedule: ['Reading a spectrum', 'Starlight and exoplanet atmospheres', 'Audience questions'],
  },
]

export const teams = [
  { name: 'Faculty Coordinators', description: 'Faculty guidance and academic mentorship.' },
  { name: 'President', description: 'Club leadership and planning.' },
  { name: 'Vice President', description: 'Club coordination and support.' },
  { name: 'Core Committee', description: 'Coordination across teams and club activities.' },
  { name: 'Technical Team', description: 'Engineering, software development and prototyping.' },
  { name: 'Research Team', description: 'Scientific inquiry, observation and experimentation.' },
  { name: 'Events and Operations', description: 'Planning and running club activities.' },
  { name: 'Design and Media', description: 'Visual design and club communications.' },
  { name: 'General Members', description: 'Students taking part in club projects and activities.' },
] as const

export interface Member {
  name: string
  team: (typeof teams)[number]['name']
  role: string
  department?: string
  biography: string
  photo?: string
  social?: { label: string; url: string }[]
  featured?: boolean
}

// Add only profiles and images approved for public display.
export const members: Member[] = []
