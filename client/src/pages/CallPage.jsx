import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { Mic, Video, Volume2, RefreshCw, PhoneOff } from "lucide-react";
import { serverUrl } from "../App";

const SIGNALING_SERVER_URL = serverUrl;

const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const CallPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { roomId, callerName = "Unknown", avatarUrl } = location.state || {};

  const [status, setStatus] = useState("Connecting...");
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    localStreamRef.current.getTracks().forEach((track) => {
      pc.addTrack(track, localStreamRef.current);
    });

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
      setStatus("Connected");
      setConnected(true);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit("signal", {
          roomId,
          data: { type: "ice-candidate", candidate: event.candidate },
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") {
        setStatus("Connection failed");
      }
    };

    return pc;
  }, [roomId]);

  const startCallAsInitiator = useCallback(async () => {
    pcRef.current = createPeerConnection();
    const offer = await pcRef.current.createOffer();
    await pcRef.current.setLocalDescription(offer);
    socketRef.current.emit("signal", { roomId, data: { type: "offer", sdp: offer } });
    setStatus("Video Calling...");
  }, [createPeerConnection, roomId]);

  const handleOffer = useCallback(
    async (sdp) => {
      pcRef.current = createPeerConnection();
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socketRef.current.emit("signal", { roomId, data: { type: "answer", sdp: answer } });
      setStatus("Connecting...");
    },
    [createPeerConnection, roomId]
  );

  const handleAnswer = useCallback(async (sdp) => {
    await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
  }, []);

  const handleIceCandidate = useCallback(async (candidate) => {
    try {
      await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }, []);

  const endCall = useCallback(() => {
    if (roomId) socketRef.current?.emit("hang-up", { roomId });
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    socketRef.current?.disconnect();
    navigate(-1); // go back to wherever the call was started from (e.g. MessagePage)
  }, [roomId, navigate]);

  useEffect(() => {
    // Guard: if someone lands on /call directly without state, bounce back.
    if (!roomId) {
      navigate("/messages", { replace: true });
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) return;
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const socket = io(SIGNALING_SERVER_URL);
        socketRef.current = socket;

        socket.on("joined-room", async ({ otherPeers }) => {
          if (otherPeers.length > 0) {
            await startCallAsInitiator();
          } else {
            setStatus("Video Calling...");
          }
        });

        socket.on("room-full", () => {
          setStatus("Call already in progress elsewhere.");
        });

        socket.on("signal", async ({ data }) => {
          if (data.type === "offer") await handleOffer(data.sdp);
          else if (data.type === "answer") await handleAnswer(data.sdp);
          else if (data.type === "ice-candidate") await handleIceCandidate(data.candidate);
        });

        socket.on("peer-hung-up", () => {
          setStatus("Call ended.");
          setConnected(false);
          setTimeout(() => navigate(-1), 800);
        });

        socket.emit("join-room", roomId);
      } catch (err) {
        setStatus("Could not access camera/microphone: " + err.message);
      }
    })();

    return () => {
      cancelled = true;
      pcRef.current?.close();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      socketRef.current?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const handleToggleMute = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMuted(!track.enabled);
  };

  const handleToggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCamOff(!track.enabled);
  };

  const handleSwitchCamera = () => {
    setStatus((s) => s); // no-op placeholder — needs device enumeration to implement fully
  };

  return (
    <div className={`calling-screen ${connected ? "calling-screen--connected" : ""}`}>
      {/* Remote peer's video — full background once connected */}
      <video ref={remoteVideoRef} autoPlay playsInline className="calling-screen__remote-video" />

      <div className="calling-screen__self-preview">
        <video ref={localVideoRef} autoPlay playsInline muted />
      </div>

      {!connected && (
        <div className="calling-screen__center">
          <div className="calling-screen__avatar">
            {avatarUrl ? (
              <img src={avatarUrl} alt={callerName} />
            ) : (
              <span className="calling-screen__avatar-fallback">{callerName.charAt(0)}</span>
            )}
          </div>
          <h1 className="calling-screen__name">{callerName}</h1>
          <p className="calling-screen__status">{status}</p>
        </div>
      )}

      <div className="calling-screen__controls">
        <button
          className={`call-btn ${muted ? "call-btn--active" : ""}`}
          onClick={handleToggleMute}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
        >
          <Mic size={22} />
        </button>

        <button
          className={`call-btn ${camOff ? "call-btn--active" : ""}`}
          onClick={handleToggleCam}
          aria-label={camOff ? "Turn camera on" : "Turn camera off"}
        >
          <Video size={22} />
        </button>

        <button className="call-btn" aria-label="Speaker">
          <Volume2 size={22} />
        </button>

        <button className="call-btn" onClick={handleSwitchCamera} aria-label="Switch camera">
          <RefreshCw size={22} />
        </button>

        <button className="call-btn call-btn--hangup" onClick={endCall} aria-label="End call">
          <PhoneOff size={22} />
        </button>
      </div>
    </div>
  );
};

export default CallPage;