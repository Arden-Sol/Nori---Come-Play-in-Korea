import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const FestivalCalendarQuery = graphql(`
  query FestivalCalendar($month: String!) {
    festivalCalendar(month: $month) {
      ongoingCount
      days {
        date
        count
      }
    }
  }
`);

export async function findCalendar(month: string) {
  const { festivalCalendar } = await graphqlClient.request(
    FestivalCalendarQuery,
    { month },
  );
  return festivalCalendar;
}
