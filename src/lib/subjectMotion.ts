import tracks from "./subjectTracks.json";

// Applied only while drawing, so physics, picking and subsequent poses don't
// inherit the previous frame's model transform or shared material settings.
export const subjectMotion = String.raw`
  const subjectKeys=SCENE_KEYS;
  function renderSubject(renderer,world,camera,subject,q){
    if(!subjectKeys || !subject || !subject.visible || !Number.isFinite(q))
      return renderer.render(world,camera);
    const time=Math.min(12,Math.max(0,q*12)), n=Math.min(11,Math.floor(time));
    const t=time-n, f=t*t*(3-2*t);
    const [width,height,depth,yaw,ink]=subjectKeys[n].map((a,i)=>a+f*(subjectKeys[n+1][i]-a));
    if(!(width||height||depth||yaw||ink))return renderer.render(world,camera);
    const size=subject.scale.clone(), orientation=subject.quaternion.clone();
    const saved=new Map();
    try{
      subject.scale.set(size.x*(1+width),size.y*(1+height),size.z*(1+depth));
      subject.rotateY(yaw);
      if(ink)subject.traverseVisible(node=>{
        const m=node.material;
        if(!m?.map || !m.color || saved.has(m))return;
        saved.set(m,[m.color.clone(),m.emissiveIntensity,m.bumpScale]);
        m.color.multiplyScalar(1+ink);
        if(m.emissiveMap)m.emissiveIntensity*=1+ink;
        if(m.bumpMap)m.bumpScale*=1-ink;
      });
      renderer.render(world,camera);
    }finally{
      subject.scale.copy(size);
      subject.quaternion.copy(orientation);
      for(const [m,[color,emission,bump]] of saved){
        m.color.copy(color);
        if(m.emissiveMap)m.emissiveIntensity=emission;
        if(m.bumpMap)m.bumpScale=bump;
      }
    }
  }
`.replace("SCENE_KEYS", "(" + JSON.stringify(tracks) + ")[document.body.dataset.template || 'sprig']");
