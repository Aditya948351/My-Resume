import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 26;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Central wireframe core representing 3D engineering & systems
    const coreGroup = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(6.2, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const coreMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(coreMesh);

    // Outer orbital ring
    const ringGeo = new THREE.TorusGeometry(9.8, 0.04, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.28,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    coreGroup.add(ringMesh);

    // Floating app-node cubes orbiting the core
    const nodeMeshes = [];
    const nodeGeo = new THREE.BoxGeometry(0.65, 1.15, 0.14);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x38bdf8 : 0xa78bfa,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      const node = new THREE.Mesh(nodeGeo, mat);
      const angle = (i / 10) * Math.PI * 2;
      const radius = 10 + (i % 3) * 1.8;
      node.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 2.8,
        Math.sin(angle) * radius
      );
      node.userData = { angle, radius, speed: 0.002 + (i % 3) * 0.0008, yOffset: node.position.y };
      coreGroup.add(node);
      nodeMeshes.push(node);
    }

    coreGroup.position.set(7.5, 0.5, -4);
    scene.add(coreGroup);

    // Particle constellation
    const particleCount = 650;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 85;
      positions[i + 1] = (Math.random() - 0.5) * 65;
      positions[i + 2] = (Math.random() - 0.5) * 50 - 10;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.15,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const mouse = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const scrollY = window.scrollY || 0;

      coreMesh.rotation.y += 0.0025;
      coreMesh.rotation.x += 0.0012;
      ringMesh.rotation.z += 0.0018;

      nodeMeshes.forEach((n) => {
        n.userData.angle += n.userData.speed;
        n.position.x = Math.cos(n.userData.angle) * n.userData.radius;
        n.position.z = Math.sin(n.userData.angle) * n.userData.radius;
        n.rotation.y += 0.01;
      });

      particles.rotation.y += 0.0004;
      coreGroup.position.y = 0.5 - scrollY * 0.003;

      camera.position.x += (mouse.x * 2.2 - camera.position.x) * 0.04;
      camera.position.y += (-mouse.y * 1.5 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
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
