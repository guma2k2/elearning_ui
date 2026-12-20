import { MeetingRoomLoader } from "@/features/collaboration/components/MeetingRoomLoader";

interface MeetingPageProps {
  params: Promise<{ meetingId: string }>;
}

export default async function MeetingPage({ params }: MeetingPageProps) {
  const { meetingId } = await params;
  return <MeetingRoomLoader meetingId={decodeURIComponent(meetingId)} />;
}
