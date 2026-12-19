import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const MAX_AVATAR_BYTES = 25 * 1024 * 1024;

export type AvatarCheck = { ok: true; url: string } | { ok: false; error: string };

/**
 * Checks an uploaded avatar before use: extension, size, GLB header, that it parses,
 * and that it contains at least one mesh. The file stays in this browser only.
 */
export async function validateAvatarFile(file: File): Promise<AvatarCheck> {
  const name = file.name.toLowerCase();
  if (!name.endsWith('.glb') && !name.endsWith('.gltf')) {
    return { ok: false, error: 'Use a .glb or .gltf file.' };
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return { ok: false, error: 'The file is larger than 25 MB.' };
  }
  if (name.endsWith('.glb')) {
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...head) !== 'glTF') {
      return { ok: false, error: 'This is not a valid GLB file.' };
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const gltf = await new Promise<GLTF>((resolve, reject) =>
      new GLTFLoader().load(url, resolve, undefined, reject),
    );
    let meshes = 0;
    gltf.scene.traverse((o: THREE.Object3D) => {
      if ((o as THREE.Mesh).isMesh) meshes++;
    });
    if (meshes === 0) {
      URL.revokeObjectURL(url);
      return { ok: false, error: 'No 3D mesh was found in this file.' };
    }
    return { ok: true, url };
  } catch {
    URL.revokeObjectURL(url);
    return { ok: false, error: 'Could not read this model. Use a self-contained GLB file.' };
  }
}
