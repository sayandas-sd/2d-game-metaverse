export default function VideoOverlay({ localStream, remoteStreams }: any) {
  return (
    <div className="absolute bottom-4 right-4 flex flex-wrap gap-2">

      {/* 🟢 LOCAL VIDEO */}
      {localStream && (
        <video
          autoPlay
          muted
          playsInline
          ref={(video) => {
            if (video) video.srcObject = localStream;
          }}
          className="w-40 h-32 border"
        />
      )}

      {/* 🔴 MULTIPLE REMOTE VIDEOS */}
      {Object.entries(remoteStreams).map(([peerId, stream]) => (
        <video
          key={peerId}
          autoPlay
          playsInline
          ref={(video) => {
            if (video) video.srcObject = stream as MediaStream;
          }}
          className="w-40 h-32 border"
        />
      ))}
    </div>
  );
}