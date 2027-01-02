// Four broad lights and optional local fill lights per pose. Only numeric colour keys travel with an export.
export const lightRig = String.raw`
  let previousLight=-1;
  function lightScene(keys,q){
    const tick=innerWidth>=761 && innerWidth/innerHeight>=1.2 && keys ? Math.round(q*480) : -1;
    if(tick===previousLight)return;
    previousLight=tick;
    if(tick<0){main.style.removeProperty("--bounce");return;}
    const pos=tick*(keys.length-1)/480;
    const i=Math.min(keys.length-2,Math.floor(pos)),u=pos-i,f=u*u*(3-2*u);
    const a=keys[i],b=keys[i+1],lights=[];
    const fill=[[50,50],[50,15],[50,85],[10,50],[90,50]];
    for(let j=0;j<a.length/4;j++){
      const k=j*4,x=a[k+3]*(1-f),y=b[k+3]*f,alpha=x+y;
      if(alpha<.002)continue;
      const rgb=[0,1,2].map(n=>Math.round((a[k+n]*x+b[k+n]*y)/alpha));
      const [cx,cy]=fill[j-4]||[j%2?80:20,j<2?22:78];
      lights.unshift("radial-gradient(ellipse "+(j<4?"68% 69%":"35% 42%")+" at "+cx+"% "+cy+"%,rgba("+rgb.join(",")+","+alpha.toFixed(3)+"),transparent)");
    }
    main.style.setProperty("--bounce",lights.join(",")||"none");
  }
`;
