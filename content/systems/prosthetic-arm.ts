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
  bullets: [
    "Designed an unsupervised autoencoder pipeline mapping live EMG signals to 6D gesture vectors for prosthetic arm control",
    "Developed computer vision gesture tracking dashboard via OpenCV/Mediapipe, to offer ground truth labels for model training",
  ],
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
