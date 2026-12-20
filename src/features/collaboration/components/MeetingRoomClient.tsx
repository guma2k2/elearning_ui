"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  PenTool,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ROUTES, chatRoomRoute } from "@/utils/constants";

interface MeetingRoomClientProps {
  meetingId: string;
}

export function MeetingRoomClient({ meetingId }: MeetingRoomClientProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function startMedia() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaError("Camera and microphone APIs are not available in this browser.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (active) {
          setMediaError(
            "Unable to access camera or microphone. Check browser permissions."
          );
        }
      }
    }

    void startMedia();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const toggleMic = () => {
    const next = !micEnabled;
    setMicEnabled(next);
    streamRef.current
      ?.getAudioTracks()
      .forEach((track) => (track.enabled = next));
  };

  const toggleCamera = () => {
    const next = !cameraEnabled;
    setCameraEnabled(next);
    streamRef.current
      ?.getVideoTracks()
      .forEach((track) => (track.enabled = next));
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      setIsScreenSharing(false);
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: cameraEnabled,
          audio: micEnabled,
        });
        streamRef.current = camStream;
        if (videoRef.current) {
          videoRef.current.srcObject = camStream;
        }
      } catch {
        setMediaError("Unable to restore camera stream.");
      }
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      toast.error("Screen sharing is not supported in this browser.");
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = displayStream;
      if (videoRef.current) {
        videoRef.current.srcObject = displayStream;
      }
      setIsScreenSharing(true);
    } catch {
      toast.error("Screen share cancelled.");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Meeting link copied.");
    } catch {
      toast.error("Unable to copy link.");
    }
  };

  const handleLeave = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    router.push(ROUTES.MY_LEARNING);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
      <header className="flex h-14 items-center justify-between gap-3 border-b border-slate-800 px-4">
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="bg-slate-800 text-slate-100">
            Live Meeting
          </Badge>
          <span className="truncate font-mono text-sm text-slate-300">
            {meetingId}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-slate-200 hover:bg-slate-800 hover:text-white"
            onClick={() => void handleCopyLink()}
          >
            <Copy className="h-4 w-4" />
            <span className="hidden sm:inline">Copy link</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-200 hover:bg-slate-800 hover:text-white"
            asChild
          >
            <Link href={chatRoomRoute(meetingId)}>
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Chat</span>
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-200 hover:bg-slate-800 hover:text-white"
            asChild
          >
            <Link href={ROUTES.WHITEBOARD}>
              <PenTool className="h-4 w-4" />
              <span className="hidden sm:inline">Whiteboard</span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          {mediaError ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-300">
              {mediaError}
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          )}
        </div>
      </main>

      <footer className="flex items-center justify-center gap-3 border-t border-slate-800 bg-slate-900/90 px-4 py-4">
        <Button
          type="button"
          size="icon"
          variant={micEnabled ? "secondary" : "destructive"}
          onClick={toggleMic}
          aria-label={micEnabled ? "Mute microphone" : "Unmute microphone"}
          className="h-11 w-11 rounded-full"
        >
          {micEnabled ? (
            <Mic className="h-5 w-5" />
          ) : (
            <MicOff className="h-5 w-5" />
          )}
        </Button>

        <Button
          type="button"
          size="icon"
          variant={cameraEnabled ? "secondary" : "destructive"}
          onClick={toggleCamera}
          aria-label={cameraEnabled ? "Turn camera off" : "Turn camera on"}
          className="h-11 w-11 rounded-full"
        >
          {cameraEnabled ? (
            <Video className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </Button>

        <Button
          type="button"
          size="icon"
          variant={isScreenSharing ? "default" : "secondary"}
          onClick={() => void toggleScreenShare()}
          aria-label="Share screen"
          className="h-11 w-11 rounded-full"
        >
          <Monitor className="h-5 w-5" />
        </Button>

        <Button
          type="button"
          variant="destructive"
          onClick={handleLeave}
          className="h-11 rounded-full px-5"
        >
          <PhoneOff className="h-4 w-4" />
          Leave
        </Button>
      </footer>
    </div>
  );
}
