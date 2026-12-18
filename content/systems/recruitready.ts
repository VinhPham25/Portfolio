import type { System } from "../types"

const system: System = {
  id: "recruit-ready",
  kind: "project",
  title: "RecruitReady",
  org: "Personal project",
  dates: "Nov 2025",
  current: false,
  metric: { value: "30 FPS", label: "pose tracking on 33 body landmarks" },
  summary:
    "Interview practice with real-time AI feedback on body language and speech.",
  story:
    "RecruitReady is interview practice that tells you how you come across, as you answer. MediaPipe and OpenCV track 33 body landmarks at 30 FPS from the camera, while Whisper transcribes speech from the microphone. Concurrent Gemini agents turn both into structured feedback on body language and speech, streamed back over Socket.IO, so you get coaching while the answer is still fresh.",
  tech: ["MediaPipe", "OpenCV", "Whisper", "Gemini", "FastAPI", "Socket.IO", "Next.js"],
  links: [
    { label: "Repository", href: "https://github.com/VinhPham25/RecruitReady" },
  ],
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
