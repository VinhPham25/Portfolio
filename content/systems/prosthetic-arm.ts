import type { System } from "../types"

const system: System = {
  id: "prosthetic-arm",
  kind: "project",
  title: "AI-powered prosthetic arm",
  org: "Georgia Tech Medical Robotics (Team Limbo)",
  role: "AI/ML Engineer",
  dates: "Aug 2025 – Feb 2026",
  location: "Atlanta, GA",
  current: false,
  metric: { value: "6D", label: "gesture vectors from live EMG" },
  summary:
    "An unsupervised model that turns muscle signals into hand gestures for a prosthetic arm.",
  story:
    "Team Limbo's prosthetic arm needs to know what hand movement its wearer intends, so I built the AI that turns muscle signals into gestures. An unsupervised autoencoder maps live 2-channel EMG to 6D gesture vectors (five finger curls and a thumb angle) that drive the arm. To give the model something to learn and check against, I built a computer-vision dashboard with OpenCV and MediaPipe that tracks the hand and supplies ground-truth labels. The result is gesture control running live from just two sensors.",
  tech: ["Python", "TensorFlow", "OpenCV", "MediaPipe", "NumPy"],
  diagram: {
    nodes: [
      { id: "emg", label: "2-channel EMG", group: "input", icon: "wave", note: "Electrical signals from muscle contractions." },
      { id: "autoencoder", label: "Autoencoder", group: "model", icon: "model" },
      { id: "gesture", label: "Gesture vector", group: "process", icon: "embed", note: "Five finger curls and a thumb angle." },
      { id: "arm", label: "Prosthetic arm", group: "output", icon: "robot" },
      { id: "camera", label: "Camera", group: "input", icon: "camera" },
      { id: "tracking", label: "MediaPipe tracking", group: "process", icon: "scan" },
      { id: "labels", label: "Ground truth", group: "store", icon: "database" },
      { id: "dashboard", label: "Tracking dashboard", group: "output", icon: "monitor" },
    ],
    edges: [
      { from: "emg", to: "autoencoder" },
      { from: "autoencoder", to: "gesture" },
      { from: "gesture", to: "arm" },
      { from: "camera", to: "tracking" },
      { from: "tracking", to: "labels" },
      { from: "tracking", to: "dashboard" },
      { from: "labels", to: "autoencoder", label: "training" },
    ],
  },
}

export default system
