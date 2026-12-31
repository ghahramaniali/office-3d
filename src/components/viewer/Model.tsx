"use client";

import { useEffect } from "react";
import { Center, useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Object3D } from "three";
import { Mesh, MeshStandardMaterial } from "three";
import { resolveMeshId } from "@/features/devices/resolveMeshId";

export interface MeshVisualState {
  meshId: string;
  isOn?: boolean | null;
  kind: "light" | "fan" | "fridge" | "unknown";
}

interface ModelProps {
  modelPath: string;
  meshStates?: MeshVisualState[];
  selectedMeshId?: string | null;
  onMeshClick?: (meshName: string) => void;
  onReady?: () => void;
}

function rememberMaterial(mesh: Mesh) {
  if (!mesh.userData.originalMaterial) {
    mesh.userData.originalMaterial = Array.isArray(mesh.material)
      ? mesh.material.map((material) => material.clone())
      : mesh.material.clone();
  }
}

function restoreMaterial(mesh: Mesh) {
  if (mesh.userData.originalMaterial) {
    mesh.material = mesh.userData.originalMaterial;
  }
}

function applyVisuals(
  root: Object3D,
  meshStates: MeshVisualState[],
  selectedMeshId: string | null | undefined,
) {
  const stateByMesh = new Map(meshStates.map((item) => [item.meshId, item]));

  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;

    rememberMaterial(child);
    restoreMaterial(child);

    const meshId = resolveMeshId(child);
    if (!meshId) return;

    const state = stateByMesh.get(meshId);
    const selected = selectedMeshId === meshId;
    if (!state && !selected) return;

    const source = Array.isArray(child.material) ? child.material : [child.material];
    const next = source.map((material) => {
      const cloned = material.clone();
      if (!(cloned instanceof MeshStandardMaterial)) {
        return cloned;
      }

      if (state?.kind === "light") {
        cloned.emissive.set(state.isOn ? "#f5d76e" : "#111827");
        cloned.emissiveIntensity = state.isOn ? 0.85 : 0.05;
      }

      if (selected) {
        cloned.emissive.set("#2aa7c9");
        cloned.emissiveIntensity = Math.max(cloned.emissiveIntensity, 0.35);
      }

      cloned.needsUpdate = true;
      return cloned;
    });

    child.material = Array.isArray(child.material) ? next : next[0];
  });
}

export function Model({
  modelPath,
  meshStates = [],
  selectedMeshId,
  onMeshClick,
  onReady,
}: ModelProps) {
  const gltf = useGLTF(modelPath);

  useEffect(() => {
    onReady?.();
  }, [gltf.scene, onReady]);

  useEffect(() => {
    applyVisuals(gltf.scene, meshStates, selectedMeshId);
  }, [gltf.scene, meshStates, selectedMeshId]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const meshId = resolveMeshId(event.object);
    if (meshId) onMeshClick?.(meshId);
  };

  return (
    <Center>
      <primitive object={gltf.scene} onClick={handleClick} />
    </Center>
  );
}
