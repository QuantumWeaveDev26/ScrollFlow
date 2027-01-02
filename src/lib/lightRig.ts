// Four broad lights per pose. Only numeric colour keys travel with an export.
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
    for(let j=0;j<4;j++){
      const k=j*4,x=a[k+3]*(1-f),y=b[k+3]*f,alpha=x+y;
      if(alpha<.002)continue;
      const rgb=[0,1,2].map(n=>Math.round((a[k+n]*x+b[k+n]*y)/alpha));
      lights.unshift("radial-gradient(ellipse 68% 69% at "+(j%2?80:20)+"% "+(j<2?22:78)+"%,rgba("+rgb.join(",")+","+alpha.toFixed(3)+"),transparent)");
    }
    main.style.setProperty("--bounce",lights.join(",")||"none");
  }
`;
