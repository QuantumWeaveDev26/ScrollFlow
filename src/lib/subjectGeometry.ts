// Profile rows are [height, left edge, right edge] in reference coordinates.
// Front-facing UVs follow the measured outline. The hidden back is reconstructed.
export const subjectGeometry = String.raw`
  let sculpted=null;
  // Normalized yaw measured at each scroll stop, from right to left profile.
  const marbleYaw=[0,.45,1,.48,0,.43,1,1,.46,.45,.42,0,0];
  function marblePose(){
    const q=progress*12,i=Math.min(11,Math.floor(q));
    return marbleYaw[i]+(marbleYaw[i+1]-marbleYaw[i])*fade(q-i,0,1);
  }
  const surfaceData=JSON.parse(document.body.dataset.subject||"null");
  async function buildSubject(data,pose=false){
    const source=Uint8Array.from(atob(data.ink),c=>c.charCodeAt(0));
    const bitmap=await createImageBitmap(new Blob([source],{type:"image/webp"}));
    const tex=new T.Texture(bitmap);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=4;
    tex.needsUpdate=true;
    const assembly=group();
    const architectural=["saanjh","house","aurora"].includes(tag);
    const pastry=["dipt","splash","tourage","last-train","coldfront","shizuku","grana"].includes(tag);
    const soft=["ondine","odaline","coldfront","shizuku","aurora","concave"].includes(tag);
    const satin=tag==="stone-mill-matcha";
    const skin=new T.MeshStandardMaterial({
      map:tex,roughness:tag==="shizuku"?.26:.8,emissiveMap:tex,
      emissive:0xffffff,emissiveIntensity:soft?.64:satin?.19:.41,color:soft?0x929292:satin?0xc2c2c2:0xababab,
      side:T.DoubleSide,alphaTest:.3,bumpMap:tex,bumpScale:soft||satin?(pastry?.066:.023):(pastry?.042:.012)
    });
    if(tag==="heliotrope" && data.marble){
      const [front,profile,rightSide,opening]=await Promise.all(data.marble.map(async ink=>{
        const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(ink),c=>c.charCodeAt(0))],{type:"image/webp"}));
        const map=new T.Texture(bitmap);
        map.colorSpace=T.SRGBColorSpace;
        map.needsUpdate=true;
        return map;
      }));
      const turn={value:0},startMix={value:1};
      anim.push(()=>{turn.value=marblePose();startMix.value=1-fade(progress,0,1/12);});
      skin.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{opening:{value:opening},startMix,rightSide:{value:rightSide},front:{value:front},profile:{value:profile},turn});
        shader.fragmentShader="uniform sampler2D front,profile,rightSide,opening;uniform float turn,startMix;\n"+shader.fragmentShader.replace(
          "#include <map_fragment>",
          "#include <map_fragment>\nvec3 ink=mix(texture2D(front,vMapUv).rgb,texture2D(profile,vMapUv).rgb,smoothstep(.51,.85,turn));diffuseColor.rgb=mix(mix(texture2D(rightSide,vMapUv).rgb,texture2D(opening,vMapUv).rgb*.72,startMix),ink,smoothstep(.05,.42,turn))*.81;"
        ).replace("#include <emissivemap_fragment>","totalEmissiveRadiance*=diffuseColor.rgb*1.35;");
      };
    }
    if(tag==="knitwear"){
      // Reuse the knit relief for the cream, cobalt and ochre yarn bands.
      const pattern={value:0};
      anim.push(()=>pattern.value=fade(progress,.39,.46)*(1-fade(progress,.68,.74)));
      skin.onBeforeCompile=shader=>{
        shader.uniforms.patternMix=pattern;
        shader.fragmentShader="uniform float patternMix;\n"+shader.fragmentShader.replace(
          "#include <map_fragment>",
          "#include <map_fragment>\n"+
          "float row=vMapUv.y+.026*sin(9.*vMapUv.x);"+
          "float stitch=clamp(diffuseColor.b*2.7,.018,1.);"+
          "vec3 yarn=mix(vec3(.94,.77,.59),vec3(.98,.46,.045),smoothstep(.61,.63,row));"+
          "float band=smoothstep(.36,.38,row)*(1.-smoothstep(.61,.63,row));"+
          "diffuseColor.rgb=mix(diffuseColor.rgb,stitch*yarn,patternMix*(1.-band));"
        ).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,diffuseColor.rgb*.39,patternMix);");
      };
    }
    if(tag==="otis"){
      maps[0].repeat.y=-1;maps[0].offset.y=1;
      anim.push(()=>{
        const wink=progress>.47&&progress<.552;
        skin.map=skin.emissiveMap=wink?maps[0]:tex;
        skin.emissiveIntensity=wink?.53:.6;
      });
    }
    if(tag==="fluxora"){skin.color.setScalar(.25);skin.emissiveIntensity=.63;}
    // Sample local height changes from the printed surface. Remove the
    // low-frequency lighting gradient so shadows don't become deep cavities.
    const relief={mire:.45,odaline:.52,house:.36,dipt:1.05,"last-train":.86,splash:1.1,
      coldfront:.9,ondine:.23,concave:.12,saanjh:.4,otis:.31,fluxora:.27,visor:.24,"moss-island":1.7}[tag];
    let heightAt;
    const fine=tag==="moss-island"||tag==="fluxora"||tag==="house";
    if(relief){
      const raster=document.createElement("canvas");
      const w=raster.width=bitmap.width,h=raster.height=bitmap.height;
      const ctx=raster.getContext("2d");
      ctx.drawImage(bitmap,0,0);
      const pixels=ctx.getImageData(0,0,w,h).data;
      const light=(i,j)=>{
        const k=(Math.max(0,Math.min(h-1,j))*w+Math.max(0,Math.min(w-1,i)))*4;
        return (.21*pixels[k]+.72*pixels[k+1]+.07*pixels[k+2])/255;
      };
      heightAt=(u,v)=>{
        const i=Math.round(u*(w-1)),j=Math.round(v*(h-1)),d=Math.max(2,Math.round(w*.021));
        return light(i,j)-.25*(light(i-d,j)+light(i+d,j)+light(i,j-d)+light(i,j+d));
      };
      skin.bumpScale*=fine?.55:1.35;
    }
    const unit=6.17/180;
    for(const [offset,sections] of data.parts){
      const uCount=fine?128:72, vCount=fine?144:116,vertices=[],uv=[],indices=[];
      const first=sections[0][0],last=sections.at(-1)[0];
      for(let v=0;v<=vCount;v++){
        const y=first+(last-first)*v/vCount;
        let index=1;
        while(index<sections.length-1&&sections[index][0]<y)index++;
        const a=sections[index-1],b=sections[index],f=(y-a[0])/(b[0]-a[0]);
        const left=a[1]+f*(b[1]-a[1]),right=a[2]+f*(b[2]-a[2]);
        const mid=(left+right)*.5,radius=(right-left)*.5;
        for(let u=0;u<=uCount;u++){
          const theta=tau*u/uCount-P/2;
          const x=mid+radius*Math.sin(theta), nz=Math.cos(theta);
          let depth=radius*(architectural?.17:pastry?.53:.59)*nz;
          if(tag==="concave")depth*=.13;
          if(tag==="moss-island")depth+=nz*(1.5*Math.sin(x*.65)*Math.cos(y*.72)+Math.sin(y*1.81));
          if(tag==="knitwear")depth+=nz*.53*Math.sin(x*2.3);
          if(tag==="hi-fire")depth*=.18;
          if(nz>0){
            if(tag==="tourage")depth+=2.3*Math.cos(x*.33+y*.055)*nz;
            if(tag==="shizuku")depth+=.37*Math.sin(3.4*x)*nz;
            if(tag==="coldfront")depth+=Math.sin(y*.43-x*.09)*nz*1.5;
            const face={"fox-couture":pose?[202,36]:[169,101],mire:[136,45],ondine:[179,77],heliotrope:[177,84],otis:[132,96],visor:[210,94],fluxora:[139,71]}[tag];
            if(face&&!pose){
              const dx=x-face[0],dy=y-face[1];
              const nose=Math.exp(-(dx*dx/32+dy*dy/103));
              const sockets=Math.exp(-((Math.abs(dx)-14)**2/48+(dy+10)**2/26));
              depth+=(nose*8-3*sockets)*nz;
            }
          }
          if(heightAt && nz>0)depth+=nz*nz*relief*heightAt((x-data.x)/data.w,(y-data.y)/data.h);
          const z=depth+offset*3;
          // Compensate perspective at the initial camera position.
          const correction=1-z*unit/9;
          vertices.push((x-data.x-data.w/2)*unit*correction,(data.y+data.h/2-y)*unit*correction,z*unit);
          uv.push((x-data.x)/data.w,(y-data.y)/data.h);
          if(u&&v){
            const q=v*(uCount+1)+u;
            indices.push(q-uCount-2,q-1,q,q-uCount-2,q,q-uCount-1);
          }
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
      geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      geo.setIndex(indices);geo.computeVertexNormals();
      const part=new T.Mesh(geo,skin);
      assembly.add(part);
    }
    if(pose){assembly.visible=false;return assembly}
    const details=group(0,0,0,assembly);
    if(tag==="fluxora"){
      for(let i=0;i<2;i++){
        const land=new T.PlaneGeometry(23,3,168,24),pos=land.attributes.position;
        for(let j=0;j<pos.count;j++){
          const x=pos.getX(j),y=pos.getY(j);
          pos.setY(j,y+x*.28+.15*Math.sin(2*x)+.065*Math.cos(x*5));
          pos.setZ(j,.15*Math.cos(x+y*6));
        }
        maps[i].wrapS=T.MirroredRepeatWrapping;maps[i].repeat.x=3;
        const ridge=new T.Mesh(land,new T.MeshBasicMaterial({map:maps[i]}));
        ridge.position.set(0,-.98-i*.94,-2+i*.34);assembly.add(ridge);
      }
    }
    if(tag==="last-train"){
      const machine=group();
      const add=(x,y,z,w,h,depth,c)=>{
        const part=new T.Mesh(cube,new T.MeshStandardMaterial({color:c,roughness:.4}));
        part.scale.set(w,h,depth);part.position.set(x,y,z);machine.add(part);return part;
      };
      add(0,.72,0,3.21,4.83,.65,"#beb4a7");
      for(let i=0;i<20;i++){
        const key=add((i%4-1.5)*.69,2.48-Math.floor(i/4)*.48,.39,.64,.406,.154,"#fff2d6");
        key.material.emissive.setHex(i===10?0xaa271a:0x282422);
      }
      add(.21,-.07,.358,1.04,.21,.125,"#0f0a07");
      add(0,-.96,.36,1.83,.74,.15,"#574c43");
      add(0,-.89,.45,1.59,.42,.09,"#211711");
      const bowl=new T.Mesh(new T.CircleGeometry(1.43,72),new T.MeshBasicMaterial({map:maps[0]}));
      bowl.position.set(3.61,.04,0);bowl.scale.y=.8;machine.add(bowl);
      const night=new T.Mesh(new T.PlaneGeometry(13,1.59),new T.MeshBasicMaterial({map:maps[1]}));
      night.position.set(0,-2.66,-.52);machine.add(night);
      anim.push(()=>{
        machine.visible=progress>.778&&progress<.893;
        machine.position.y=-fade(progress,.838,.901)*5.83;
        machine.rotation.y=dx*.16;
        main.toggleAttribute("data-machine",machine.visible);
        main.toggleAttribute("data-station",progress>=.893);
      });
    }
    if(tag==="coldfront"||tag==="grana"){
      for(let j=0;j<14;j++){
        const a=j*2.4,r=2.5+.33*Math.sin(j);
        const berry=new T.Mesh(ballGeo,mat(tag==="grana"?"#941c28":"#71132c"));
        berry.scale.setScalar(.08+(j%4)*.043);
        berry.position.set(Math.sin(a)*r,Math.cos(a)*r*.83,(j%3)*.41);
        details.add(berry);
      }
    }
    if(tag==="moss-island"){
      const islands=[[-4.41,-.36,.29],[4.2,-.21,.33],[-4.46,2.32,.15],[3.7,1.8,.21],[-3.18,1.4,.13]];
      for(const [x,y,scale] of islands){
        const rock=assembly.children[0].clone();
        rock.position.set(x,y,-.36);rock.scale.setScalar(scale);
        rock.rotation.set(0,x*.18,y*.19);
        details.add(rock);
      }
      const leaves=new T.InstancedMesh(ballGeo,mat("#75943f"),140);
      const leaf=new T.Object3D();
      for(let j=0;j<140;j++){
        const x=rnd()*3.7-1.85,y=1.71-.25*x*x+rnd()*.18;
        leaf.position.set(x,y,.4*rnd());
        leaf.scale.set(.019,.033+rnd()*.097,.014);
        leaf.rotation.z=rnd()*1.7-.85;leaf.updateMatrix();
        leaves.setMatrixAt(j,leaf.matrix);
      }
      assembly.add(leaves);
    }
    if(tag==="stone-mill-matcha"){
      for(let i=0;i<72;i++){
        const bud=new T.Mesh(ballGeo,mat(i%2?"#59722f":"#8f9e46"));
        bud.scale.set(.038,.083,.024);bud.position.set(rnd()*.73-.6,1+rnd()*3,rnd()*.7);
        details.add(bud);
      }
    }
    if(tag==="splash"){
      // A crown sheet lifted by the shell, with separate ballistic droplets.
      const sauce=group();
      const surface=new T.PlaneGeometry(1,1,128,16),pos=surface.attributes.position,uv=surface.attributes.uv;
      const glaze=new T.MeshPhysicalMaterial({color:"#a22508",roughness:.25,clearcoat:1,side:T.DoubleSide});
      sauce.add(new T.Mesh(surface,glaze));
      const spray=Array.from({length:54},(_,i)=>{
        const drop=new T.Mesh(ballGeo,glaze),r=.022+.055*rnd();
        drop.scale.set(r,r*(1+rnd()),r);
        sauce.add(drop);
        return {drop,a:i*2.4,lift:2.8+rnd()*5,speed:1.4+rnd()*3,delay:rnd()*.21};
      });
      anim.push(()=>{
        const q=progress;
        sauce.visible=q>.574&&q<.782;
        if(!sauce.visible)return;
        const elapsed=(q-.574)/.208;
        const pulse=Math.sin(elapsed*P);
        sauce.position.set(-1.52,-1.94,-.42);
        sauce.scale.setScalar(Math.min(1,camera.aspect));
        for(let i=0;i<pos.count;i++){
          const a=uv.getX(i)*tau,v=uv.getY(i);
          const lip=.55+.72*Math.pow(.5+.5*Math.sin(9*a+2*Math.cos(5*a)),4);
          const r=.64+v*(1.68+elapsed)+.19*Math.sin(5*a)*v*v;
          pos.setXYZ(i,r*Math.cos(a),pulse*(.33+lip*v**3)*1.83,r*Math.sin(a)*.62);
        }
        pos.needsUpdate=true;surface.computeVertexNormals();
        for(const {drop,a,lift,speed,delay} of spray){
          const t=elapsed-delay,r=1.65+t*speed;
          drop.visible=t>0;drop.position.set(r*Math.cos(a),.32+t*lift-7*t*t,r*Math.sin(a)*.59);
          drop.rotation.z=-Math.atan2(speed*Math.cos(a),lift-14*t);
        }
      });
    }
    if(tag==="shizuku"){
      const flight=group();
      for(let i=0;i<4;i++){
        const glass=assembly.clone();
        glass.scale.setScalar(.58);glass.position.set((i-1.5)*2.53,.56,0);
        glass.traverse(o=>{if(o.isMesh){
          o.material=o.material.clone();
          if(i===2){o.material.color.set("#6559ef");o.material.emissive.set("#6465c7");}
          if(i===3){o.material.color.set("#ffe4bf");o.material.emissive.set("#cc8557");}
        }});
        flight.add(glass);
      }
      anim.push(()=>{
        const q=progress;
        flight.visible=q>.794&&q<.95;
        main.toggleAttribute("data-flight",flight.visible);
        main.toggleAttribute("data-story",q>.719&&q<=.794);
        main.toggleAttribute("data-close",q>=.95);
        main.toggleAttribute("data-sesame",q>=.613&&q<=.719);
        flight.scale.setScalar(Math.min(1,camera.aspect*.56));
        flight.rotation.y=dx*.23;
      });
      const straw=new T.Mesh(new T.CylinderGeometry(.024,.025,1.38,16),mat("#344628"));
      straw.position.set(.01,2.55,0);details.add(straw);
    }
    if(tag==="saanjh"){
      const reflection=assembly.children[0].clone();
      reflection.scale.y=-.74;reflection.position.y=-data.h*unit*.87;
      reflection.material=skin.clone();reflection.material.transparent=true;reflection.material.opacity=.34;
      assembly.add(reflection);
    }
    if(tag==="aurora"||tag==="house"){
      const desert=tag==="aurora";
      const ground=new T.PlaneGeometry(26,15,210,126);
      ground.rotateX(-P/2);
      const pos=ground.attributes.position,colors=[];
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),z=pos.getZ(i);
        const ridges=Math.sin(43*x+z*3+Math.cos(6*z))*Math.sin(31*z);
        const grain=Math.sin(i*373.63)*Math.cos(i*.821);
        const peak=(a,b,w)=>Math.exp(-((x-a)**2+(z-b)**2)/w);
        const elevation=desert?0:4.5*peak(-3,-5,4)+3.5*peak(.5,-6,5)+2.8*peak(4,-1,6);
        const rough=.15*ridges+.18*grain;
        pos.setY(i,desert?-.57+.038*ridges+.018*grain:1.54+elevation*(1+rough*.31)+rough*.06);
        const color=new T.Color(desert?0x604027:elevation>.15?0x364534:0x466170);
        color.multiplyScalar(.74+rough+(desert?peak(-4,-3,8)*.7:0));
        colors.push(color.r,color.g,color.b);
      }
      ground.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      ground.computeVertexNormals();
      const terrain=new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:desert?.88:.91}));
      if(desert)terrain.scale.x=2;
      if(!desert){
        // Keep the waterline behind the villa.
        terrain.position.z=-8;
        terrain.position.y=-.25;
      }
      assembly.add(terrain);
      if(desert){
        const portal=new T.BoxGeometry(2.25,5.28,.1);
        const tint=[];
        for(let i=0;i<portal.attributes.position.count;i++){
          const c=new T.Color(portal.attributes.position.getY(i)>0?0xc89248:0xffdf85);
          tint.push(c.r,c.g,c.b);
        }
        portal.setAttribute("color",new T.Float32BufferAttribute(tint,3));
        const gate=new T.Mesh(portal,new T.MeshBasicMaterial({vertexColors:true}));
        gate.position.set(-3.71,2.36,-3);gate.rotation.y=-.27;gate.rotation.z=-.03;assembly.add(gate);
        for(const [index,x,y,w,h] of [[0,-4.84,1.25,2.72,2.83],[1,-.94,1.69,6.21,3.67]]){
          const shell=new T.PlaneGeometry(w,h,52,24),points=shell.attributes.position;
          for(let j=0;j<points.count;j++){
            const u=points.getX(j),v=points.getY(j);
            points.setZ(j,.23*Math.cos(u*2+index)*Math.cos(v*1.3)+.06*Math.sin(u*9+v*4));
          }
          const cloud=new T.Mesh(shell,new T.MeshBasicMaterial({map:maps[index],transparent:true,depthWrite:false}));
          cloud.position.set(x,y,-1.63);assembly.add(cloud);
          anim.push((p,t)=>{cloud.position.x=x+.09*Math.sin(t*.33+index)+dx*.22;});
        }
        const shade=new T.Mesh(ballGeo,new T.MeshBasicMaterial({color:0x271508,transparent:true,opacity:.65}));
        shade.scale.set(1.65,.025,.43);shade.position.set(.29,-.55,.05);assembly.add(shade);
      }
    }
    const poses={};
    if(data.poses){
      for(const [key,form] of Object.entries(data.poses)){
        poses[key]=await buildSubject(form,true);
      }
    }
    model.visible=false;
    sculpted={poses,assembly,details,architectural,pastry};
  }
  function positionSubject(p,t,shiftX,shiftY,dolly){
    const {assembly,details,architectural,pastry}=sculpted;
    const wave=Math.sin(p*P),cycle=Math.sin(p*tau);
    const size=Math.min(1,camera.aspect/(surfaceData.w/180+.18));
    const closeup=tag==="mire"?.55:tag==="ondine"?.45:pastry?.17:.12;
    assembly.scale.setScalar(size*(1+closeup*wave));
    assembly.rotation.set(dy*.32+.05*wave,dx*.52+(architectural?.08:pastry?.43:.21)*cycle,
      (pastry?.11:.028)*Math.sin(p*P*4));
    if(tag==="house"){
      const outro=progress>.45&&progress<.55;
      if(outro!==main.hasAttribute("data-outro"))main.toggleAttribute("data-outro",outro);
    }
    if(tag==="heliotrope"){
      const turn=marblePose();
      assembly.rotation.set(dy*.2,dx*.36-.08*turn,0);
      assembly.position.set(.32*turn+.05,-.04*turn,0);
      assembly.scale.setScalar(size*(1+.025*turn));
    }
    if(tag==="aurora")assembly.rotation.set(0,cycle*.08,0);
    assembly.position.set(0,tag==="mire"?wave*1.1:.07*cycle,0);
    if(tag==="mire"){
      const q=progress,poses=sculpted.poses;
      const active=q<.305?"portrait":q<.39?"front":q<.45?"back":q<.55?"front":q<.715?"look":"type";
      if(main.dataset.pose!==active)main.dataset.pose=active;
      assembly.visible=active==="portrait";
      assembly.scale.setScalar(size*(1+.04*Math.sin(q*10)));
      assembly.position.y=0;
      assembly.rotation.y=dx*.35+.18*Math.sin(q*20);
      for(const [key,form] of Object.entries(poses)){
        form.visible=key===active;
        if(!form.visible)continue;
        const editorial=key==="look";
        const rise=Math.min(1,Math.max(0,(q-.46)/.09));
        form.position.set(editorial?-Math.min(2.65,camera.aspect*1.6):0,
          editorial?-.5+(q-.58)*15:rise*6.98,0);
        form.scale.setScalar(Math.min(1,camera.aspect*1.45));
        form.rotation.y=dx*.45+.28*Math.sin((q-.34)*37);
      }
    }
    if(surfaceData.poses&&tag!=="mire"){
      const q=progress;
      const phase=tag==="fox-couture"&&q>.64?"runway":tag==="last-train"&&q>.39&&q<.67?"menu":
        tag==="shizuku"&&q>.41&&q<.62?"latte":
        tag==="tourage"&&q>.27&&q<.69?"dough":
        tag==="dipt"&&q>.39&&q<.64?"wafer":
        tag==="splash"&&q>.281?(q>.566?"taco":"shell"):"hero";
      if(main.dataset.phase!==phase)main.dataset.phase=phase;
      assembly.visible=phase==="hero";
      const desktop=camera.aspect>1.19;
      let column=-1;
      for(const [name,form] of Object.entries(sculpted.poses)){
        form.visible=phase==="menu"||name===phase;
        if(!form.visible)continue;
        const [x,y]=phase==="runway"?[195,92]:phase==="menu"?[160+column++*99,96]:
          phase==="dough"?[165,92]:phase==="latte"?[160,109]:
          phase==="wafer"?[216,123]:phase==="taco"?[222,72]:[217,110];
        const cx=surfaceData.x+surfaceData.w/2,cy=surfaceData.y+surfaceData.h/2;
        form.position.set(desktop?(x-cx)*camera.aspect*6.17/320:phase==="menu"?(column-1)*camera.aspect*1.8:0,
          desktop?(cy-y)*6.17/180:0,.05);
        form.scale.setScalar(desktop?1:Math.min(1,camera.aspect*.85));
        form.rotation.set(dy*.25,.14*Math.sin(q*20)+dx*.42,phase==="dough"?-.03:.05*cycle);
      }
    }
    details.rotation.z=cycle*.46+t*.045;
    if(tag==="moss-island"){
      details.rotation.z=.027*Math.sin(t);
      assembly.scale.setScalar(size*(1+fade(progress,.27,.57)*.82));
      assembly.position.y=-fade(progress,.27,.57)*1.24;
    }
    if(tag==="stone-mill-matcha"){
      details.rotation.z=0;
      details.children.forEach((bud,i)=>{
        bud.position.y=1+((i*.37-t*1.7-progress*9)%3+3)%3;
        bud.rotation.z=t+i;
      });
    }
    if(tag==="otis"){
      assembly.scale.setScalar(size);
      assembly.rotation.set(.022*dy,.035*cycle+.35*dx,0);
      assembly.position.y=0;
    }
    if(tag==="fluxora"){
      assembly.scale.setScalar(size*(1+.02*wave));
      assembly.rotation.set(0,.05*cycle+.4*dx,0);
    }
    if(tag==="coldfront"){
      const q=progress,blast=fade(q,.39,.465)*(1-fade(q,.545,.635));
      assembly.scale.multiplyScalar(1-blast*.999);
      details.scale.setScalar(1+blast*.78);
      main.toggleAttribute("data-blast",blast>.6);
    }
    const q0=progress;
    const stages={
      "knitwear":q0>.42,
      "stone-mill-matcha":q0<.19,
      "burger-stack":q0>.175&&q0<.37||q0>.85,
      "hi-fire":q0<.21||q0>.79,
      "renaissance-film":q0<.39,
      "concave":q0<.28||q0>.74
    };
    if(Object.hasOwn(stages,tag)){
      if(tag==="knitwear"){
        const close=fade(q0,.42,.49)*(1-fade(q0,.57,.73));
        main.toggleAttribute("data-sweater",stages[tag]);
        main.toggleAttribute("data-macro",close>.4);

      }
      model.visible=!stages[tag];
      assembly.visible=stages[tag];
      if(model.visible)return;
    }
    if(tag==="last-train"&&progress>.778){
      assembly.visible=false;camera.position.set(0,0,9);camera.lookAt(0,0,0);return;
    }
    const strength=architectural?.45:tag==="mire"?.24:1;
    const pan=arc*cycle*strength*.12;
    const radius=9*(1-dolly*strength*.72);
    assembly.position.x+=shiftX*strength*5;
    assembly.position.y-=shiftY*strength*4;
    camera.position.set(radius*Math.sin(pan),lift*wave*strength,radius*Math.cos(pan));
    camera.lookAt(0,0,0);
    if(tag==="splash"&&q0>.566){
      const impact=Math.sin(P*fade(q0,.566,.787));
      const form=sculpted.poses.taco;
      form.position.x-=impact*1.59;
      form.position.y-=impact*1.04;
      form.rotation.z+=impact*.38;
      form.scale.multiplyScalar(1.19+.1*Math.sin(q0*8));
    }
    if(tag==="shizuku"&&q0>.719){
      assembly.visible=false;
      camera.position.set(0,0,9);camera.lookAt(0,0,0);
    }
    if(tag==="knitwear"){
      assembly.scale.setScalar(size*(.96+1.18*fade(q0,.42,.49)*(1-fade(q0,.5,.59))));
      assembly.position.set(0,0,0);
    }
    if(tag==="fox-couture"&&q0>.64){
      sculpted.poses.runway.scale.setScalar(size*.89);
      sculpted.poses.runway.position.y=.05;
    }
    if(tag==="odaline"){
      assembly.children.slice(0,3).forEach((m,j)=>{
        m.position.x=-2.6*p;
        m.position.z=j===0?-1.4*p:j*p*.85;
      });
    }
  }
`;
