import type { Metadata } from 'next';
import ClientApp from './ClientApp';

export function generateStaticParams() {
  return [
    { slug: [] },
    { slug: ['free-qr-menu'] },
    { slug: ['services'] },
    { slug: ['pricing'] },
    { slug: ['contact'] },
    { slug: ['about'] },
    { slug: ['gorakhpur'] },
    { slug: ['uttar-pradesh'] }
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const path = slug?.join('/') || '';

  if (path === 'free-qr-menu') {
    return {
      title: 'Free 1-Minute QR Menu Maker | Trinetra Restaurant OS',
      description:
        'Create a printable QR Menu Card for your cafe, restaurant, or food stall in 60 seconds — 100% Free, no login required. Claim 6 Months Free Trial of Trinetra Restaurant OS (First 5 Customers).',
      alternates: {
        canonical: 'https://trinetradigitalsolution.com/free-qr-menu',
      },
      openGraph: {
        title: 'Free 1-Minute QR Menu Maker | Trinetra Restaurant OS',
        description:
          'Generate a printable QR Menu Card in 60 seconds for free. Upgrade to Trinetra Restaurant OS for live ordering, KDS & POS (6 Months Free for First 5 Restaurants).',
        url: 'https://trinetradigitalsolution.com/free-qr-menu',
        type: 'website',
      },
    };
  }

  return {};
}

export default function CatchAllPage() {
  return <ClientApp />;
}
