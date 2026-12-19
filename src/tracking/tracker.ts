import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

/**
 * Camera tracking. Starts only after the user clicks a camera button and allows the camera.
 * All processing happens on the device. Positions are normalised 0..1; x is mirrored
 * so moving your hand right moves it right on screen.
 */
export interface Pt {
  x: number;
  y: number;
  z: number;
}

export const tracking = {
  enabled: false,
  hand: { x: 0.5, y: 0.5, present: false, points: [] as Pt[] },
  head: { x: 0, y: 0, present: false },
  error: null as string | null,
};

/** Served from this app's own origin (public/mediapipe): no third-party network needed. */
const WASM_ROOT = '/mediapipe/wasm';
const HAND_MODEL = '/mediapipe/models/hand_landmarker.task';
const FACE_MODEL = '/mediapipe/models/face_landmarker.task';

let stream: MediaStream | null = null;
let video: HTMLVideoElement | null = null;
let raf = 0;

export async function startTracking(): Promise<void> {
  tracking.error = null;
  try {
    const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
    const hands = await HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: HAND_MODEL },
      runningMode: 'VIDEO',
      numHands: 1,
    });
    const face = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL },
      runningMode: 'VIDEO',
      numFaces: 1,
    });
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
    video = document.createElement('video');
    video.srcObject = stream;
    video.muted = true;
    await video.play();
    tracking.enabled = true;

    const loop = () => {
      if (!video || !tracking.enabled) return;
      if (video.currentTime > 0) {
        const now = performance.now();
        const h = hands.detectForVideo(video, now);
        const hand = h.landmarks[0];
        if (hand) {
          const points = hand.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z }));
          tracking.hand = { x: points[9].x, y: points[9].y, present: true, points };
        } else {
          tracking.hand.present = false;
        }
        const f = face.detectForVideo(video, now);
        const mesh = f.faceLandmarks[0];
        if (mesh) {
          const nose = mesh[1];
          tracking.head = { x: 0.5 - nose.x, y: nose.y - 0.5, present: true };
        } else {
          tracking.head.present = false;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  } catch (e) {
    tracking.enabled = false;
    tracking.error =
      e instanceof Error && /Permission|NotAllowed/i.test(e.name)
        ? 'Camera permission was not allowed.'
        : 'Camera tracking could not start on this device.';
  }
}

export function stopTracking() {
  tracking.enabled = false;
  tracking.hand.present = false;
  tracking.head.present = false;
  cancelAnimationFrame(raf);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video = null;
}
