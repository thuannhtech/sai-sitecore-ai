import type { Metadata } from 'next';
import { Urbanist } from 'next/font/google';
import ProgrammesPage from '../../../../components/sites/hkstp/programmes/ProgrammesPage';

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-urbanist',
});

export const metadata: Metadata = {
  title: 'Startup Programmes: Ideation to Incubation & Acceleration | HKSTP',
  description:
    'HKSTP offers comprehensive support to startups at all stages, including ideation, incubation, acceleration, and funding programmes.',
  keywords: [
    'Entrepreneurship',
    'Hong Kong Startup',
    'Incubation & Support Programmes',
    'Ideation Programme',
    'Incu-Bio Programme',
    'Co-Acceleration Programme',
    'Elite Programme',
    'Co-incubation Programme',
    'AI Startup',
    'Biomedical Tech',
    'Startup Funding',
    'Incubation Programme',
    'Startup Incubation',
    'I&T Funding',
    'Mentorship Programme',
    'HKSTP I&T Community',
  ],
  openGraph: {
    title: 'Startup Programmes: Ideation to Incubation & Acceleration | HKSTP',
    description:
      'HKSTP offers comprehensive support to startups at all stages, including ideation, incubation, acceleration, and funding programmes.',
    type: 'website',
    url: 'https://www.hkstp.org/en/programmes',
    images: ['/sites/hkstp/media/programmes/ico_cursor.png'],
  },
};

export default function HkstpProgrammesRoute() {
  return (
    <div className={urbanist.variable}>
      <ProgrammesPage />
    </div>
  );
}
