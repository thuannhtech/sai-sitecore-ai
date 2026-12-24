import type { Metadata } from 'next';
import { Urbanist } from 'next/font/google';
import IncubationProgrammePage from '../../../../../../components/sites/hkstp/incubation-programme/IncubationProgrammePage';

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-urbanist',
});

export const metadata: Metadata = {
  title: 'Incubation Programme | Tech Startup Support & Funding | HKSTP',
  description:
    'Join HKSTP’s Incubation Programme for comprehensive support in finance, mentorship, and resources. Build a strong foundation for your tech startup with us!',
  keywords: [
    'hkstp incubation',
    'hkstp incubation programme',
    'science park incubation',
    'hkstp incubation program',
    'incubation',
    'incubation hkstp',
    'incubation programme',
    'incubation fund',
    'business incubation centers',
    'hkstp portal',
  ],
  openGraph: {
    title: 'Incubation Programme | Tech Startup Support & Funding | HKSTP',
    description:
      'Join HKSTP’s Incubation Programme for comprehensive support in finance, mentorship, and resources. Build a strong foundation for your tech startup with us!',
    type: 'website',
    url: 'https://www.hkstp.org/en/programmes/incubation/incubation-programme',
    images: ['/sites/hkstp/media/programmes/ico_cursor.png'],
  },
};

export default function HkstpIncubationProgrammeRoute() {
  return (
    <div className={urbanist.variable}>
      <IncubationProgrammePage />
    </div>
  );
}
