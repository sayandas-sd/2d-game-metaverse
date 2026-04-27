const peers = new Map<string, RTCPeerConnection>();
const streams = new Map<string, MediaStream>();

let localStream: MediaStream | null = null;


function createPeer(peerId: string, send: any) {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  pc.onicecandidate = (e) => {
    if (e.candidate) {
      send({
        type: "SIGNAL",
        to: peerId,
        signal: { candidate: e.candidate },
      });
    }
  };

  pc.ontrack = (e) => {
    const stream = e.streams[0];

    // Duplicate stream check
    if (streams.has(peerId)) return; 

    streams.set(peerId, stream);

    window.dispatchEvent(
      new CustomEvent("REMOTE_STREAM", {
        detail: { peerId, stream },
      })
    );
  };

  return pc;
}

// No DUPLICATE ERROR)
function addTracks(pc: RTCPeerConnection) {
  if (!localStream) return;

  localStream.getTracks().forEach((track) => {
    const exists = pc.getSenders().some((s) => s.track?.id === track.id);

    if (!exists) {
      pc.addTrack(track, localStream!);
    }
  });
}


export async function startVideoCall(peerId: string, send: any, caller: boolean) {
  if (peers.has(peerId)) return;

  if (!localStream) {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    window.dispatchEvent(
      new CustomEvent("LOCAL_STREAM", { detail: localStream })
    );
  }

  const pc = createPeer(peerId, send);
  peers.set(peerId, pc);

  addTracks(pc);

  if (caller) {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    send({
      type: "SIGNAL",
      to: peerId,
      signal: { sdp: offer },
    });
  }
}


export async function handleSignal(data: any, send: any) {
  const peerId = data.from;
  let pc = peers.get(peerId);

  if (!pc) {
    pc = createPeer(peerId, send);
    peers.set(peerId, pc);
  }

  const signal = data.signal;


  if (signal.sdp) {
    const desc = new RTCSessionDescription(signal.sdp);

    // Ignore duplicate Answer
    if (desc.type === "answer" && pc.signalingState !== "have-local-offer") {
      return;
    }

    // Ignore duplicate offer
    if (desc.type === "offer" && pc.signalingState !== "stable") {
      return;
    }

    await pc.setRemoteDescription(desc);

    
    if (desc.type === "offer") {
      if (!localStream) {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        window.dispatchEvent(
          new CustomEvent("LOCAL_STREAM", { detail: localStream })
        );
      }

      addTracks(pc);

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      send({
        type: "SIGNAL",
        to: peerId,
        signal: { sdp: answer },
      });
    }
  }

  //ice candidate
  if (signal.candidate) {
    try {
      if (pc.remoteDescription) {
        await pc.addIceCandidate(signal.candidate);
      }
    } catch (e) {
      console.error("ICE error:", e);
    }
  }
}

export function stopVideoCall(peerId: string) {
  const pc = peers.get(peerId);

  if (pc) {
    pc.close();
    peers.delete(peerId);
  }

  streams.delete(peerId);

  window.dispatchEvent(
    new CustomEvent("REMOVE_STREAM", {
      detail: { peerId },
    })
  );
}