import type { System } from "../types"

const system: System = {
  id: "recruit-ready",
  kind: "earlier",
  title: "RecruitReady",
  org: "Personal project",
  current: false,
  metric: { value: "30 FPS", label: "pose tracking on 33 body landmarks" },
  summary:
    "Interview practice with real-time AI feedback on body language and speech.",
  bullets: [
    "Tracks 33 body landmarks at 30 FPS with MediaPipe and OpenCV, analyzes speech with Whisper, and returns structured feedback from concurrent Gemini agents over Socket.IO",
  ],
  tech: ["MediaPipe", "OpenCV", "Whisper", "Gemini", "FastAPI", "Socket.IO", "Next.js"],
  diagram: {
    nodes: [
      { id: "camera", label: "Camera", group: "input", icon: "camera" },
      { id: "mic", label: "Microphone", group: "input", icon: "mic" },
      { id: "landmarks", label: "Landmarks", group: "process", icon: "scan" },
      { id: "speech", label: "VAD + Whisper", group: "process", icon: "wave" },
      { id: "vision", label: "Visual agent", group: "model", icon: "agent" },
      { id: "voice", label: "Speech agent", group: "model", icon: "agent" },
      { id: "socket", label: "Socket.IO", group: "process", icon: "server" },
      { id: "scorecard", label: "Scorecard", group: "output", icon: "chart" },
    ],
    edges: [
      { from: "camera", to: "landmarks" },
      { from: "mic", to: "speech" },
      { from: "landmarks", to: "vision" },
      { from: "speech", to: "voice" },
      { from: "vision", to: "socket" },
      { from: "voice", to: "socket" },
      { from: "socket", to: "scorecard" },
    ],
  },
}

export default system
