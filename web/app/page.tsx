"use client";

import { useEffect, useState } from "react";
import GameCanvas from "@/components/GameCanvas";
import VideoOverlay from "@/components/VideoOverlay";

export default function Page() {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});

  useEffect(() => {
    // ✅ REMOTE STREAM ADD
    const onRemote = (e: any) => {
      const { peerId, stream } = e.detail;

      setRemoteStreams((prev) => ({
        ...prev,
        [peerId]: stream,
      }));
    };

    // ✅ REMOTE STREAM REMOVE (FIXED)
    const onRemove = (e: any) => {
      const { peerId } = e.detail; // ✅ FIX

      setRemoteStreams((prev) => {
        const copy = { ...prev };
        delete copy[peerId];
        return copy;
      });
    };

    // ✅ LOCAL STREAM (optional but recommended)
    const onLocal = (e: any) => {
      setLocalStream(e.detail);
    };

    window.addEventListener("REMOTE_STREAM", onRemote);
    window.addEventListener("REMOVE_STREAM", onRemove);
    window.addEventListener("LOCAL_STREAM", onLocal);

    return () => {
      window.removeEventListener("REMOTE_STREAM", onRemote);
      window.removeEventListener("REMOVE_STREAM", onRemove);
      window.removeEventListener("LOCAL_STREAM", onLocal);
    };
  }, []);

  return (
    <div className="w-full h-screen flex items-center justify-center bg-black">
      <GameCanvas />

      <VideoOverlay
        localStream={localStream}
        remoteStreams={remoteStreams}
      />
    </div>
  );
}