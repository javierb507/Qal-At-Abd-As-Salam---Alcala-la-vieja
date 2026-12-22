import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CameraMode, TerrainMode } from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';

export interface CameraFocusTarget {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

export interface CameraCommand {
  type: 'zoom_in' | 'zoom_out' | 'reset_north' | 'toggle_2d_3d';
  nonce: number;
}

export interface CameraTelemetry {
  x: number;
  y: number;
  z: number;
  azimuthDeg: number;
  distanceM: number;
  is2D: boolean;
}

interface CameraRigProps {
  mode: CameraMode;
  terrainMode: TerrainMode;
  focusTarget: CameraFocusTarget | null;
  command: CameraCommand | null;
  onTelemetry: (t: CameraTelemetry) => void;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  mode,
  terrainMode,
  focusTarget,
  command,
  onTelemetry,
}) => {
  const { camera, gl } = useThree();
  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const keys = useRef<Record<string, boolean>>({});
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const yawPitch = useRef({ yaw: -0.6, pitch: -0.15 });
  const telemetryTimer = useRef(0);

  // Smooth Google Earth-style fly-to interpolation state
  const flyRef = useRef<{
    active: boolean;
    toPos: THREE.Vector3;
    toTarget: THREE.Vector3;
  }>({
    active: false,
    toPos: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  });

  useEffect(() => {
    if (!focusTarget) return;
    flyRef.current = {
      active: true,
      toPos: new THREE.Vector3(...focusTarget.position),
      toTarget: new THREE.Vector3(...focusTarget.target),
    };
  }, [focusTarget]);

  // Handle Google Maps-style Zoom / Compass North / 2D-3D Tilt commands
  useEffect(() => {
    if (!command || !orbitRef.current) return;
    const ctrl = orbitRef.current;
    const target = ctrl.target.clone();
    const offset = camera.position.clone().sub(target);
    const dist = offset.length();

    if (command.type === 'zoom_in') {
      offset.multiplyScalar(0.72);
      if (offset.length() < 14) offset.setLength(14);
      flyRef.current = { active: true, toPos: target.clone().add(offset), toTarget: target };
    } else if (command.type === 'zoom_out') {
      offset.multiplyScalar(1.42);
      if (offset.length() > 3400) offset.setLength(3400);
      flyRef.current = { active: true, toPos: target.clone().add(offset), toTarget: target };
    } else if (command.type === 'reset_north') {
      // Snap camera to face North (-Z), keeping current elevation angle and distance
      const horiz = Math.hypot(offset.x, offset.z);
      const newPos = new THREE.Vector3(target.x, camera.position.y, target.z + Math.max(horiz, 10));
      flyRef.current = { active: true, toPos: newPos, toTarget: target };
    } else if (command.type === 'toggle_2d_3d') {
      const polar = Math.acos(Math.max(-1, Math.min(1, offset.y / (dist || 1))));
      const currently2D = polar < 0.25;
      if (currently2D) {
        // Tilt back to 3D Google Earth angle (~52 deg)
        const newPos = new THREE.Vector3(
          target.x - dist * 0.45,
          target.y + dist * 0.62,
          target.z + dist * 0.64
        );
        flyRef.current = { active: true, toPos: newPos, toTarget: target };
      } else {
        // Snap to top-down 2D Google Maps view (North-up)
        const newPos = new THREE.Vector3(target.x, target.y + Math.max(dist, 160), target.z + 6);
        flyRef.current = { active: true, toPos: newPos, toTarget: target };
      }
    }
  }, [command, camera]);

  useEffect(() => {
    if (mode === 'first_person') {
      flyRef.current.active = false;
      const ground = getTerrainHeight(-35, 68, terrainMode);
      camera.position.set(-35, ground + 1.65, 68);
      camera.lookAt(-35, ground + 4, 48);
      const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      yawPitch.current = { yaw: euler.y, pitch: euler.x };
    } else if (mode === 'drone') {
      flyRef.current.active = false;
      camera.position.set(0, 75, 130);
      camera.lookAt(0, 0, 0);
      const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      yawPitch.current = { yaw: euler.y, pitch: euler.x };
    }
  }, [mode, camera, terrainMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const dom = gl.domElement;
    const onMouseDown = (e: MouseEvent) => {
      flyRef.current.active = false;
      if (mode === 'orbit') return;
      isDragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || mode === 'orbit') return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      yawPitch.current.yaw -= dx * 0.0032;
      yawPitch.current.pitch = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, yawPitch.current.pitch - dy * 0.0032)
      );
    };
    const onMouseUp = () => {
      isDragging.current = false;
    };
    const onWheel = () => {
      flyRef.current.active = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [mode, gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (mode === 'orbit' && flyRef.current.active && orbitRef.current) {
      const alpha = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(flyRef.current.toPos, alpha);
      orbitRef.current.target.lerp(flyRef.current.toTarget, alpha);
      orbitRef.current.update();
      if (
        camera.position.distanceTo(flyRef.current.toPos) < 0.6 &&
        orbitRef.current.target.distanceTo(flyRef.current.toTarget) < 0.6
      ) {
        flyRef.current.active = false;
      }
    }

    if (mode !== 'orbit') {
      const euler = new THREE.Euler(yawPitch.current.pitch, yawPitch.current.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      const speed = mode === 'first_person' ? 14 : 42;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      if (mode === 'first_person') forward.y = 0;
      forward.normalize();

      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      right.y = 0;
      right.normalize();

      const move = new THREE.Vector3();
      if (keys.current['KeyW'] || keys.current['ArrowUp']) move.add(forward);
      if (keys.current['KeyS'] || keys.current['ArrowDown']) move.sub(forward);
      if (keys.current['KeyD'] || keys.current['ArrowRight']) move.add(right);
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) move.sub(right);
      if (mode === 'drone') {
        if (keys.current['KeyE'] || keys.current['Space']) move.y += 1;
        if (keys.current['KeyQ'] || keys.current['ShiftLeft']) move.y -= 1;
      }

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * dt);
        camera.position.add(move);
      }

      if (mode === 'first_person') {
        const ground = getTerrainHeight(camera.position.x, camera.position.z, terrainMode);
        camera.position.y = ground + 1.65;
      } else if (mode === 'drone') {
        const ground = getTerrainHeight(camera.position.x, camera.position.z, terrainMode);
        camera.position.y = Math.max(ground + 4, camera.position.y);
      }
    }

    telemetryTimer.current += dt;
    if (telemetryTimer.current > 0.12) {
      telemetryTimer.current = 0;
      let azimuthDeg = 0;
      let distanceM = 150;
      let is2D = false;

      if (orbitRef.current) {
        const off = camera.position.clone().sub(orbitRef.current.target);
        distanceM = off.length();
        azimuthDeg = THREE.MathUtils.radToDeg(Math.atan2(off.x, off.z));
        const polar = Math.acos(Math.max(-1, Math.min(1, off.y / (distanceM || 1))));
        is2D = polar < 0.25;
      } else {
        azimuthDeg = THREE.MathUtils.radToDeg(-yawPitch.current.yaw);
      }

      onTelemetry({
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
        azimuthDeg,
        distanceM,
        is2D,
      });
    }
  });

  if (mode !== 'orbit') return null;

  return (
    <OrbitControls
      ref={orbitRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      screenSpacePanning={false}
      maxPolarAngle={Math.PI * 0.485}
      minDistance={12}
      maxDistance={3600}
    />
  );
};
