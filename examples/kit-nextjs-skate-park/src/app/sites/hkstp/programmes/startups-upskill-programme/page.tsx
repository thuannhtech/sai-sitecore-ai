import type { Metadata } from 'next';
import StartupsUpskillPage from '../../../../../components/sites/hkstp/startups-upskill-programme/StartupsUpskillPage';

export const metadata: Metadata = {
  title: 'Startups Upskill Programme | Empower Your Team | HKSTP',
  description:
    "Discover how HKSTP's UpSkill Programme is helping startups like Asynk and HairCosys upskill for the digital economy. Learn how we can support your growth!",
  keywords: ['asynk', 'haircosys', 'up skill', 'upskill', 'upskilling based startup'],
  openGraph: {
    title: 'Startups Upskill Programme | Empower Your Team | HKSTP',
    description:
      "Discover how HKSTP's UpSkill Programme is helping startups like Asynk and HairCosys upskill for the digital economy. Learn how we can support your growth!",
    type: 'website',
    url: 'https://www.hkstp.org/en/programmes/startups-upskill-programme',
    images: ['/sites/hkstp/media/programmes/ico_cursor.png'],
  },
};

export default function HkstpStartupsUpskillRoute() {
  return <StartupsUpskillPage />;
}
