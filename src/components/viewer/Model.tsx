"use client";

import { useEffect } from "react";
import { Center, useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";

interface ModelProps {
  modelPath: string;
  onMeshClick?: (meshName: string) => void;
  onReady?: () => void;
}

export function Model({ modelPath, onMeshClick, onReady }: ModelProps) {
  const gltf = useGLTF(modelPath);

  // Signals that the GLB finished loading (parent hides its loader).
  useEffect(() => {
    onReady?.();
  }, [gltf.scene, onReady]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const name = event.object?.name;
    if (name) onMeshClick?.(name);
  };

  return (
    <Center>
      <primitive object={gltf.scene} onClick={handleClick} />
    </Center>
  );
}
