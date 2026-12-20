import { ChatRoomLoader } from "@/features/collaboration/components/ChatRoomLoader";

interface ChatRoomPageProps {
  params: Promise<{ roomId: string }>;
}

export default async function ChatRoomPage({ params }: ChatRoomPageProps) {
  const { roomId } = await params;
  return <ChatRoomLoader roomId={decodeURIComponent(roomId)} />;
}
