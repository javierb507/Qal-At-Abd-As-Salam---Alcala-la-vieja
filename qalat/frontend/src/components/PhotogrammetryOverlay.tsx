import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export interface PhotogrammetryConfig {
  url: string | null;
  filename: string;
  opacity: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  visible: boolean;
}

interface PhotogrammetryOverlayProps {
  config: PhotogrammetryConfig;
}

/**
 * Cargador de fotogrametría real / escaneo LiDAR (.glb / .gltf con soporte Draco) (Issue #3)
 * Permite superponer restos reales escaneados (E1) sobre la reconstrucción histórica.
 */
export const PhotogrammetryOverlay: React.FC<PhotogrammetryOverlayProps> = ({ config }) => {
  const [sceneObj, setSceneObj] = useState<THREE.Group | null>(null);

  useEffect(() => {
    if (!config.url) {
      setSceneObj(null);
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);

    loader.load(
      config.url,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        setSceneObj(root);
      },
      undefined,
      (err) => {
        console.error('Error al cargar modelo fotogramétrico GLB:', err);
      }
    );

    return () => {
      cancelled = true;
      draco.dispose();
    };
  }, [config.url]);

  useEffect(() => {
    if (!sceneObj) return;
    sceneObj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mat = (child as THREE.Mesh).material;
        const mats = Array.isArray(mat) ? mat : [mat];
        mats.forEach((m) => {
          if (m && 'opacity' in m) {
            m.transparent = config.opacity < 1;
            m.opacity = config.opacity;
            m.needsUpdate = true;
          }
        });
      }
    });
  }, [sceneObj, config.opacity]);

  if (!config.visible || !sceneObj) return null;

  return (
    <primitive
      object={sceneObj}
      name="QALAT_Fotogrametria_E1"
      position={[config.offsetX, config.offsetY, config.offsetZ]}
      scale={[config.scale, config.scale, config.scale]}
    />
  );
};
