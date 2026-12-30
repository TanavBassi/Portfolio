import { getAnalytics } from "@/lib/analytics";
import AnalyticsView from "@/components/admin/AnalyticsView";

export default async function AdminAnalyticsPage() {
  const initial = await getAnalytics("30d");
  return <AnalyticsView initial={initial} />;
}
