// Geometry generation and STL export remain available without a GPU preview.
export function initializePreview({ THREE, OrbitControls, camera, stage, pixelRatio = 1 }) {
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(pixelRatio, 2));
    renderer.domElement.className = 'webgl';
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    stage.append(renderer.domElement);
    return { renderer, orbit };
  } catch (error) {
    renderer?.dispose();
    const message = stage.ownerDocument.createElement('p');
    message.className = 'preview-unavailable';
    message.setAttribute('role', 'status');
    message.textContent = '3D preview unavailable. Editing and STL exports still work. Enable browser graphics acceleration or try another supported device to preview your design.';
    stage.append(message);
    console.warn('3D preview unavailable:', error);
    return { renderer: null, orbit: { target: new THREE.Vector3(), update() {} } };
  }
}
