
"use client";

export default function VoiceControls({ joinVoice }: any) {
  return (
    <button
      onClick={joinVoice}
      style={{
        position: "fixed",
        bottom: 100,
        right: 20,
        padding: 10,
      }}
    >
      🎙️ Join Voice
    </button>
  );
}