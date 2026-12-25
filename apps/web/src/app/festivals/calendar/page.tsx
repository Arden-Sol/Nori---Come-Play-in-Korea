import type { Metadata } from 'next';
import { FestivalCalendar } from '@/features/FestivalCalendar';

export const metadata: Metadata = { title: 'Festival calendar' };

export default function FestivalCalendarPage({
  searchParams,
}: PageProps<'/festivals/calendar'>) {
  return <FestivalCalendar searchParams={searchParams} />;
}
