import { ServiceOffering } from './types';
export { INITIAL_PROJECTS } from './data/projects';

export const BRAND = {
  name: 'VUVISUALS',
  founder: 'Duy Anh',
  role: 'Freelance Videographer & Editor',
  location: 'Breda, Netherlands',
  availability: 'Available worldwide',
  statement:
    'Cinematic video production and editing for events, artists, and brands.',
};

export const SERVICES: ServiceOffering[] = [
  {
    id: 'event-videography',
    index: '01',
    title: 'Event videography',
    subtitle: 'Festivals, nightlife & live productions',
    description:
      'From early setup to peak energy on the dance floor. Capturing atmosphere, crowds, and detail in sharp aftermovies and fast-turnaround recaps built to land while the moment is still alive.',
    deliverables: ['Aftermovies (9:16 & 16:9)', 'Same-day & next-day reels', 'Backstage & atmosphere coverage'],
    relatedCategory: 'Events',
  },
  {
    id: 'artist-dj-content',
    index: '02',
    title: 'Artist & DJ content',
    subtitle: 'Live sets, tour visuals & press kits',
    description:
      'Visuals crafted to hit as hard as the music itself. Cut rhythmically to the track with a raw yet refined cinematic look for DJs, performers, and management teams.',
    deliverables: ['Vertical live-set highlights', 'Tour & show recaps', 'Press kit & release teasers'],
    relatedCategory: 'Artists',
  },
  {
    id: 'commercial-video',
    index: '03',
    title: 'Commercial video production',
    subtitle: 'Brand films, campaigns & visual stories',
    description:
      'Purpose-driven brand films and campaigns where authenticity meets cinematography. From concept and production to sound design and color grading, tailored to your brand identity.',
    deliverables: ['Brand & campaign films', 'Interview & editorial series', 'Product & launch visuals'],
    relatedCategory: 'Brands',
  },
  {
    id: 'social-media-content',
    index: '04',
    title: 'Social media content',
    subtitle: 'Native 9:16 storytelling built for retention',
    description:
      'Vertical films designed for the way audiences watch today. No generic templates—just concise cinematic stories with strong pacing, sharp framing, and a consistent visual signature.',
    deliverables: ['Instagram Reels & TikTok series', 'Short-form campaign packages', 'Editing & color grading'],
    relatedCategory: 'Events',
  },
];

export const BIOGRAPHY = {
  lead: 'I am a freelance videographer and editor with a passion for telling stories through moving image. What started with a camera and curiosity grew into a drive to capture moments that move people and stay with them.',
  paragraph1:
    'Travel plays a major role in my work. New places, different cultures, and unexpected encounters constantly inspire me and shape the way I look at storytelling. Whether trekking through the mountains of Canada, shooting a documentary, or filming a live event, I am always looking for real moments and authentic emotion.',
  paragraph2:
    'Beyond travel, I thrive on events, festivals, and live productions. The energy of a crowd, the people behind the scenes, and the challenge of capturing unrepeatable moments make every project unique. From concept to final cut, I focus on visuals that do more than look good—they tell a story.',
  closing: 'My goal is simple: to make films that make people feel something.',
};

export const CONTACT_LINKS = {
  email: 'duyanhvu@hotmail.nl',
  instagram: 'https://www.instagram.com/vusuals_/',
  instagramHandle: '@vusuals_',
};
