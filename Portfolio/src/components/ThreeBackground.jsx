import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 28;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const coreGroup = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(6.2, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const coreMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(coreMesh);

    const ringGeo = new THREE.TorusGeometry(9.6, 0.03, 12, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa3e635,
      transparent: true,
      opacity: 0.22,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    coreGroup.add(ringMesh);

    const nodeMeshes = [];
    const nodeGeo = new THREE.BoxGeometry(0.6, 1.05, 0.12);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xa3e635 : 0x475569,
        wireframe: true,
        transparent: true,
        opacity: 0.4,
      });
      const node = new THREE.Mesh(nodeGeo, mat);
      const angle = (i / 8) * Math.PI * 2;
      const radius = 10 + (i % 2) * 1.6;
      node.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 2.4,
        Math.sin(angle) * radius
      );
      node.userData = { angle, radius, speed: 0.0016 + (i % 3) * 0.0005 };
      coreGroup.add(node);
      nodeMeshes.push(node);
    }

    coreGroup.position.set(8, 0.5, -5);
    scene.add(coreGroup);

    const particleCount = 320;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80;
      positions[i + 1] = (Math.random() - 0.5) * 60;
      positions[i + 2] = (Math.random() - 0.5) * 45 - 10;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x64748b,
      size: 0.12,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const mouse = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', onPointerMove);
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let animId;
    const renderFrame = () => {
      const scrollY = window.scrollY || 0;
      coreGroup.position.y = 0.5 - scrollY * 0.0025;
      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderFrame();
    } else {
      const animate = () => {
        animId = requestAnimationFrame(animate);
        coreMesh.rotation.y += 0.0018;
        coreMesh.rotation.x += 0.0008;
        ringMesh.rotation.z += 0.0012;

        nodeMeshes.forEach((n) => {
          n.userData.angle += n.userData.speed;
          n.position.x = Math.cos(n.userData.angle) * n.userData.radius;
          n.position.z = Math.sin(n.userData.angle) * n.userData.radius;
          n.rotation.y += 0.008;
        });

        particles.rotation.y += 0.0003;
        camera.position.x += (mouse.x * 1.6 - camera.position.x) * 0.04;
        camera.position.y += (-mouse.y * 1.2 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        renderFrame();
      };
      animate();
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      icoGeo.dispose();
      icoMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      nodeGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="three-canvas-container" aria-hidden="true" />;
}
