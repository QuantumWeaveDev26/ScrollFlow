let vendor: Promise<void> | undefined;
export async function productArt(
  brand: string,
  description: string,
  accent: string,
) {
  const response = await fetch("/api/studio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mediaOnly: true,
      prompt: description.slice(0, 1200),
    }),
  });
  const { plan, error } = await response.json();
  if (!response.ok || !plan?.object)
    throw Error(error || "Try generating again.");
  vendor ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/vendor/three-160.min.js";
    script.onload = () => resolve();
    script.onerror = () => {
      vendor = undefined;
      reject(Error("Could not load the 3D renderer."));
    };
    document.head.append(script);
  });
  await vendor;
  // The same pinned Three.js runtime used by template exports.
  const T = (window as typeof window & { THREE: any }).THREE;
  const r = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene();
  try {
    r.setSize(480, 400);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    const cam = new T.PerspectiveCamera(34, 1.2, 0.1, 50);
    cam.position.set(2, 2.5, 8);
    cam.lookAt(0, 1.5, 0);
    const colors: Record<string, string> = {
      cream: "#efddc5",
      mint: "#bfd9cd",
      rose: "#ebc5c9",
      sky: "#bcd6ea",
      slate: "#495161",
    };
    const bg = colors[plan.tone] || colors.cream;
    scene.background = new T.Color(bg);
    const key = new T.DirectionalLight(0xfff5e8, 2.6);
    key.position.set(-3, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.02;
    scene.add(key, new T.HemisphereLight(0xffffff, 0xffddcc, 1.45));
    const edge = new T.DirectionalLight(0xffffff, 3);
    edge.position.set(3, 3, -4);
    scene.add(edge);
    const floor = new T.Mesh(
      new T.PlaneGeometry(100, 100),
      new T.MeshStandardMaterial({ color: bg }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const jar = plan.object === "jar",
      bottle = plan.object === "bottle",
      radius = jar ? 1.15 : 0.76,
      h = jar ? 1.65 : bottle ? 2.2 : 3;
    const tint = /^#[a-f0-9]{6}$/i.test(accent) ? accent : "#255849";
    const lid = bottle ? 0.34 : radius * 0.95;
    const points = [
      [0, 0],
      [radius * 0.92, 0],
      [radius, 0.09],
      [radius, h - 0.09],
      [radius * 0.96, h],
      [lid, h + (bottle ? 0.36 : 0.05)],
      [lid, h + (bottle ? 0.66 : 0.08)],
      [0, h + (bottle ? 0.66 : 0.08)],
    ];
    function place(geo: any, material: any, y: number) {
      const m = new T.Mesh(geo, new T.MeshStandardMaterial(material));
      m.position.y = y;
      m.castShadow = true;
      scene.add(m);
      return m;
    }
    place(
      new T.LatheGeometry(
        points.map(([x, y]) => new T.Vector2(x, y)),
        128,
      ),
      { color: tint, roughness: 0.25, metalness: 0.22 },
      0,
    );
    place(
      new T.CylinderGeometry(lid, lid, bottle ? 0.56 : jar ? 0.26 : 0.09, 96),
      { color: 0xcab598, metalness: 0.48, roughness: 0.34 },
      h + (bottle ? 0.85 : jar ? 0.17 : 0.09),
    );
    const label = document.createElement("canvas");
    label.width = 1536;
    label.height = 384;
    const g = label.getContext("2d")!;
    g.fillStyle = "#fff8ed";
    g.fillRect(0, 0, 1536, 384);
    g.fillStyle = "#202e2b";
    g.textAlign = "center";
    g.font = "bold 78px Georgia";
    g.fillText(brand, 768, 212, 450);
    g.fillStyle = tint;
    g.fillRect(698, 258, 140, 6);
    const map = new T.CanvasTexture(label);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    place(
      new T.CylinderGeometry(
        radius + 0.004,
        radius + 0.004,
        jar ? 0.95 : 1.25,
        128,
        1,
        true,
      ),
      { map, roughness: 0.6 },
      h * 0.49,
    ).rotation.y = Math.PI + 0.18;
    r.render(scene, cam);
    for (const q of [0.84, 0.65, 0.45, 0.28]) {
      const src = r.domElement.toDataURL("image/webp", q);
      if (src.length <= 15500) return src;
    }
    throw Error("Try a shorter brand name.");
  } finally {
    scene.traverse((o: any) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
      o.shadow?.dispose();
    });
    r.dispose();
    r.forceContextLoss();
  }
}
