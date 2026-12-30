// ---- Bộ dựng hình: 9 hiệu ứng, bật tắt từng cái được ----
const FXL = [['noise', 'Mặt đường, tường có vân', 'Procedural noise'], ['rough', 'Độ nhám, kính và nước phản chiếu', 'Roughness map'], ['ao', 'Bóng râm trong góc, dưới mái hiên', 'Ambient occlusion'], ['sky', 'Bầu trời HDR, hoàng hôn', 'HDRI sky'], ['soft', 'Bóng đổ mềm', 'Soft shadows'], ['sss', 'Da và lá cây trong nắng', 'Subsurface scattering'], ['vol', 'Nắng xuyên tán cây', 'Volumetric light'], ['blur', 'Nhòe khi chạy nhanh', 'Motion blur'], ['grade', 'Màu phim', 'Color grade']];
const GU = { uT: { value: 0 }, uNoise: { value: 1 }, uRough: { value: 1 }, uSSS: { value: 1 }, uWet: { value: 0 }, uSoft: { value: 0 }, uSearch: { value: .01 }, uTaps: { value: 14 } };
const tag = (m, o) => { Object.assign(m.defines ||= {}, o); return m; };
const NOISE = `
float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}
float gf(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*gn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s/.9375;}
`;
{ // vá các mảnh shader dùng chung của three
  const C = T.ShaderChunk;
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('float getShadow(', `uniform float uSoft,uSearch,uTaps;
	float gPcss(sampler2D sm, vec2 size, vec3 c){
		float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853, zb=0., n=0.;
		for(int i=0;i<9;i++){ float r=sqrt((float(i)+.5)/9.), t=float(i)*2.39996+a; float d=unpackRGBAToDepth(texture2D(sm,c.xy+vec2(cos(t),sin(t))*r*uSearch)); if(d<c.z-.0004){ zb+=d; n+=1.; } }
		vec2 e=1.2/size; if(n<.5) return .25*(step(c.z,unpackRGBAToDepth(texture2D(sm,c.xy+e*vec2(-.5,-.5))))+step(c.z,unpackRGBAToDepth(texture2D(sm,c.xy+e*vec2(.5,-.5))))+step(c.z,unpackRGBAToDepth(texture2D(sm,c.xy+e*vec2(-.5,.5))))+step(c.z,unpackRGBAToDepth(texture2D(sm,c.xy+e*vec2(.5,.5)))));
		float R=clamp((c.z-zb/n)*uSoft,1.3/size.x,uSearch*1.5), s=0., w=0.;
		for(int i=0;i<20;i++){ if(float(i)>=uTaps) break; float r=sqrt((float(i)+.5)/uTaps), t=float(i)*2.39996+a; s+=step(c.z-R*.05,unpackRGBAToDepth(texture2D(sm,c.xy+vec2(cos(t),sin(t))*r*R))); w+=1.; }
		return s/w;
	}
	float getShadow(`).replace('if ( frustumTest ) {', 'if ( frustumTest ) {\n\t\tif(uSoft>0.) return gPcss(shadowMap,shadowMapSize,shadowCoord.xyz);\n');
  const L = C.lights_physical_pars_fragment, i = L.indexOf('void RE_IndirectDiffuse_Physical('), j = L.lastIndexOf('}', i);
  C.lights_physical_pars_fragment = 'uniform float uSSS;\n' + L.slice(0, j) + `
	#ifdef SSS
		{ float nl=dot(geometry.normal,directLight.direction); vec3 w=vec3(.42,.17,.08); vec3 k=clamp((nl+w)/((1.+w)*(1.+w)),0.,1.)-clamp(nl,0.,1.)*vec3(.72,.86,.93);
		reflectedLight.directDiffuse+=uSSS*max(k,vec3(0.))*directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.12,.9,.82);
		float th=pow(clamp(1.-abs(dot(geometry.normal,geometry.viewDir)),0.,1.),2.5)*pow(clamp(dot(-directLight.direction,geometry.viewDir)*.5+.5,0.,1.),3.); reflectedLight.directDiffuse+=uSSS*th*directLight.color*vec3(.34,.1,.05); }
	#endif
	#ifdef HAIR
		{ vec3 px=dFdx(-geometry.position), py=dFdy(-geometry.position); vec2 ux=dFdx(vUv), uy=dFdy(vUv); vec3 T_=normalize(py*ux.x-px*uy.x+1e-7); vec3 hv=normalize(directLight.direction+geometry.viewDir); float th=dot(T_,hv), sp=pow(sqrt(max(0.,1.-th*th)),70.), sp2=pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),18.); float vis=clamp(dot(geometry.normal,directLight.direction)*.8+.25,0.,1.); reflectedLight.directSpecular+=vis*directLight.color*(sp*(vec3(.006)+.35*material.diffuseColor)+sp2*.3*material.diffuseColor); }
	#endif
	#ifdef LEAF
		{ float bk=clamp(-dot(geometry.normal,directLight.direction)*.6+.4,0.,1.), vw=pow(clamp(dot(-directLight.direction,geometry.viewDir),0.,1.),4.); reflectedLight.directDiffuse+=uSSS*(bk*.5+vw*1.3)*directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.35,1.25,.45); }
	#endif
` + L.slice(j);
}
const SURF = `
#if defined(GS) && GS>=8
{
	vec3 q=vRest; float gD=length(vViewPosition);
	#if GS==8
		vec2 u1=vec2(atan(q.x,q.z)*.16+q.x*.7,q.y); float fw=1.-smoothstep(.3,.9,fwidth(u1.x*620.)+fwidth(u1.y*620.)), wv=gn(u1*vec2(420.,620.))*fw, fo=gf(vec2(q.x*13.+q.z*9.,q.y*6.5)), fo2=gf(vec2(q.x*5.-q.z*7.+9.,q.y*17.));
		diffuseColor.rgb*=mix(1.,.86+.2*fo+.1*(wv-.5),uNoise); gH=(wv*.00025+fo*.008+fo2*.0022)*uNoise; roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor+.1*(fo-.5),.08,1.),uRough);
	#elif GS==9
		float f1=1.-smoothstep(.3,.9,fwidth(q.x*900.)+fwidth(q.y*900.)), po=gn(q.xy*900.+q.z*400.)*f1, bl=gf(q.xy*24.+q.z*17.), b2=gf(q.xy*95.+q.z*60.); diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.03,.965,.95),vec3(.985,1.015,1.02),bl)*(.965+.07*b2),uNoise); gH=(po*.00016+b2*.0005)*uNoise; roughnessFactor=mix(roughnessFactor,clamp(.4+.2*b2+.1*po,.2,1.),uRough);
	#elif GS==10
		float a=gn(vec2(atan(q.x,q.z+.02)*70.,q.y*14.)); if(vCut<a*.075) discard; diffuseColor.rgb*=.7+.6*a;
	#endif
}
#elif defined(GS)
{
	vec3 gP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz; float gD=length(vViewPosition);
	#ifdef FLAT_SHADED
	vec3 gN=vec3(0.,1.,0.);
	#else
	vec3 gN=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
	#endif
	float up=smoothstep(.6,.9,abs(gN.y)); vec2 q=abs(gN.y)>.6?gP.xz:(abs(gN.x)>abs(gN.z)?gP.zy:gP.xy);
	#if GS==1 || GS==2
		float big=gf(q*.11), mid=gf(q*.8+7.), wear=smoothstep(.42,.75,gf(q*.35+31.)), wet=0.; float f1=1.-smoothstep(.25,.8,fwidth(q.x*46.)+fwidth(q.y*46.)), f2=1.-smoothstep(.25,.9,fwidth(q.x*14.)+fwidth(q.y*14.));
		float g1=gn(q*46.), g2=gn(q*14.+3.), st=gn(q*95.)*f1;
	#endif
	#if GS==1
		float cr=abs(gn(q*.9+big*3.)-.5), ck=(1.-smoothstep(.0,.022,cr))*smoothstep(.55,.7,gf(q*.23+90.))*f2; float dirt=smoothstep(.62,.8,gf(q*.5+200.));
		vec3 al=mix(vec3(.86,.88,.92),vec3(1.16,1.12,1.06),big)*(.78+.3*mid)*(1.-.16*wear)*(1.+f1*(g1-.5)*.75+f2*(g2-.5)*.3+smoothstep(.8,.95,st)*.7)*(1.-.55*ck)*(1.-.3*dirt);
		diffuseColor.rgb*=mix(vec3(1.),al*.82,uNoise); gH=(g1*.006*f1+g2*.007*f2-ck*.014)*uNoise;
		wet=uWet*smoothstep(.36,.62,1.-big+.3*(1.-mid)); roughnessFactor=mix(roughnessFactor,clamp(.9-.26*wear-.12*dirt+.12*(g2-.5),.3,1.),uRough); roughnessFactor=mix(roughnessFactor,mix(.42,.05,wet),uWet*uRough); diffuseColor.rgb*=1.-.45*uWet; gH*=1.-wet;
	#elif GS==2
		vec3 al=vec3(.76+.14*big)*(.86+.24*mid)*(1.+f1*(g1-.5)*.3+f2*(g2-.5)*.16); al*=mix(vec3(1.),vec3(.82,.78,.72),smoothstep(.58,.78,gf(q*.42+60.))*.7); diffuseColor.rgb*=mix(vec3(1.),al,uNoise); gH=(g1*.002*f1+g2*.002*f2)*uNoise;
		wet=uWet*smoothstep(.4,.62,1.-big+.2*(1.-mid)); roughnessFactor=mix(roughnessFactor,clamp(.7-.3*wear+.2*(mid-.5),.24,1.),uRough); roughnessFactor=mix(roughnessFactor,mix(.35,.05,wet),uWet*uRough); diffuseColor.rgb*=1.-.35*uWet;
	#elif GS==3
		float a=gf(q*.9+gN.xz*9.), b=gn(q*vec2(9.,1.1)), fine=gn(q*38.)*(1.-smoothstep(.3,.9,fwidth(q.x*38.)+fwidth(q.y*38.))); float grime=(1.-smoothstep(.0,.9,gP.y))*(1.-up), str=smoothstep(.55,.9,b)*(1.-up)*.12;
		vec3 al=vec3(.9+.2*a)*(1.+(fine-.5)*.12)*(1.-grime*.3-str); diffuseColor.rgb*=mix(vec3(1.),al,uNoise); gH=(fine*.0016)*uNoise; roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor-.22+.4*a,.2,1.),uRough); roughnessFactor=mix(roughnessFactor,.25,uWet*up*uRough*.8);
	#elif GS==4
		float a=gf(q*.35), b=gn(q*vec2(2.6,.16)), fine=gn(q*22.)*(1.-smoothstep(.3,.9,fwidth(q.x*22.)+fwidth(q.y*22.))), wl=smoothstep(.45,.8,roughnessFactor); vec3 al=vec3(.88+.22*a)*(1.-.2*smoothstep(.5,.95,b)*wl)*(1.+(fine-.5)*.12*wl)*(1.-.22*(1.-smoothstep(0.,2.2,gP.y))); diffuseColor.rgb*=mix(vec3(1.),al,uNoise); gH=fine*.002*wl*uNoise; roughnessFactor=mix(.88,roughnessFactor,uRough); gM=uRough;
	#elif GS==5
		float a=gf(q*1.3), s=gn(q*vec2(3.,26.)); roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor-.2+.32*a+.08*s,.12,1.),uRough); diffuseColor.rgb*=mix(1.,.94+.12*a,uNoise);
	#elif GS==7
		vec2 w=q*vec2(.9,1.7); float t=uT; gH=(gn(w+vec2(t*.5,t*.9))+gn(w*2.3-vec2(t*.8,t*.3))*.5+gn(w*5.1+t)*.22)*.16/(1.+gD*.03); diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.5,.55),uRough); roughnessFactor=mix(roughnessFactor,min(.6,.09+gD*.0016),uRough);
	#endif
}
#endif
`;
T.Material.prototype.onBeforeCompile = function (s) {
  for (const k in GU) s.uniforms[k] = GU[k]; if (!s.fragmentShader.includes('#define STANDARD')) return;
  const df = this.defines || {}, rest = df.CUT !== undefined || df.GS >= 8; if (rest) s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vRest;\n#ifdef CUT\nattribute float cut; varying float vCut;\n#endif\nvoid main() {\nvRest=position;\n#ifdef CUT\nvCut=cut;\n#endif\n');
  s.fragmentShader = s.fragmentShader.replace('void main() {', `${rest ? 'varying vec3 vRest;\n#ifdef CUT\nvarying float vCut;\n#endif\n' : ''}#ifdef GS\nuniform float uT,uNoise,uRough,uWet;${NOISE}\n#endif\nvoid main() {\nfloat gH=0.,gM=1.;\n${df.CUT !== undefined ? df.CUT === 2 ? 'if(abs(vCut)>1.) discard;' : 'if(vCut<0.) discard;' : ''}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + SURF).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=gM;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef HAIR
	normal=normalize(vNormal);
#endif
#ifdef GS
	{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1)*faceDirection; vec2 dh=vec2(dFdx(gH),dFdy(gH)); normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); }
#endif`);
};
// ---- Trời HDR tự vẽ: cùng một công thức cho vòm trời và ánh sáng phản chiếu ----
const SKYP = { // z thiên đỉnh, m lưng trời, a chân trời phía nắng, b chân trời đối diện, s nắng, l mây sáng, d mây tối, v hướng nắng, g mặt đất
  day: { z: [.13, .34, .78], m: [.36, .62, .95], a: [.9, .95, .95], b: [.62, .8, .95], s: [1.5, 1.35, 1.1], l: [1.35, 1.35, 1.35], d: [.55, .64, .76], v: [-.5, .78, .5], g: [.3, .28, .25], c: .5 },
  dusk: { z: [.1, .13, .34], m: [.4, .24, .42], a: [1.9, .78, .28], b: [.4, .25, .36], s: [3.4, 1.55, .5], l: [2.1, .82, .45], d: [.26, .17, .3], v: [-.4, .3, .87], g: [.12, .09, .1], c: .44 },
  night: { z: [.006, .01, .035], m: [.02, .03, .075], a: [.13, .085, .1], b: [.07, .06, .1], s: [.1, .13, .22], l: [.06, .065, .1], d: [.012, .015, .035], v: [-.35, .62, .6], g: [.05, .04, .045], c: .5 } };
const sunDir = t => new T.Vector3(...SKYP[t].v).normalize();
const SKYF = NOISE + `uniform vec3 z,m,a,b,s,l,d,v,g;uniform float c,env,uT,night,rain;varying vec3 vD;
vec3 sky(vec3 r){ float y=max(r.y,0.),k=clamp(dot(r,v),.0001,1.),az=clamp(dot(normalize(r.xz+1e-4),normalize(v.xz))*.5+.5,.0001,1.); vec3 h=mix(b,a,pow(az,2.2)),o=mix(h,m,smoothstep(0.,.3,y)); o=mix(o,z,smoothstep(.1,.8,y)); o+=s*(pow(k,6.)*.16+pow(k,48.)*.45);
 vec2 q=r.xz/(y+.16)*1.05+uT*.004; float f=gf(q*1.25),f2=gf((q+normalize(v.xz)*.22)*1.25), dn=smoothstep(c-rain*.25,c+.32,f)*smoothstep(.015,.16,y); vec3 cl=mix(d,l*(1.+pow(k,8.)*1.4),clamp((f-f2)*2.6+.45,0.,1.)); o=mix(o,cl,dn*.88);
 if(night>.5){ vec2 u=r.xz/(1.+y)*170.; float e=gh(floor(u)); o+=step(.9875,e)*(1.-dn)*smoothstep(.05,.3,y)*(.35+.65*gh(floor(u)+9.))*(1.-smoothstep(0.,.5,length(fract(u)-.5))); }
 if(env<.5) o+=s*(smoothstep(night>.5?.9991:.9993,night>.5?.9994:.9997,k)*(night>.5?26.:9.))*(1.-dn*.8);
 o=mix(o,vec3(dot(o,vec3(.3,.5,.2)))*vec3(.72,.76,.84),rain*.8); if(env>.5) o=mix(g,o,smoothstep(-.12,.02,r.y)); return clamp(o,0.,60.); }
void main(){ gl_FragColor=vec4(sky(normalize(vD)),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
function makeSky(env) { const u = { env: { value: env }, night: { value: 0 }, rain: { value: 0 }, c: { value: .5 }, uT: GU.uT }; for (const k of 'zmasldvgb') u[k] = { value: new T.Vector3() }; const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKYF }); m.set = (t, r) => { const P = SKYP[t]; for (const k of 'zmaslgbd') u[k].value.set(...P[k]); u.v.value.copy(sunDir(t)); u.c.value = P.c; u.night.value = t === 'night' ? 1 : 0; u.rain.value = r ? 1 : 0; }; return m; }

function makeGfx(ren, scene, cam, sun, coarse, calm) {
  const KEY = 'phongngumo-dohoa', on = {}; FXL.forEach(([k]) => on[k] = true); if (calm) on.blur = false; const G = { on, tier: coarse ? 2 : 3, pick: 'auto', off: false };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { for (const [k] of FXL) if (typeof d.on?.[k] === 'boolean') on[k] = d.on[k]; if (['auto', 'dep', 'nhe'].includes(d.pick)) G.pick = d.pick; } } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on, pick: G.pick })); } catch {} };
  const ok2 = ren.capabilities.isWebGL2 && !!(ren.extensions.get('EXT_color_buffer_float') || ren.extensions.get('EXT_color_buffer_half_float')); if (!ok2) G.tier = 0;
  const NEED = { ao: 2, vol: 2, blur: 2, soft: 2, noise: 1, sky: 1, rough: 1, sss: 0, grade: 1 }, lv = G.lv = () => !ok2 ? 0 : G.pick === 'dep' ? 3 : G.pick === 'nhe' ? 0 : G.tier, act = G.act = k => !G.off && on[k] && lv() >= NEED[k];
  // Trời và ánh sáng môi trường
  const pm = new T.PMREMGenerator(ren), envM = makeSky(1), dome = G.dome = makeSky(0), envS = new T.Scene(), envs = {}; envS.add(new T.Mesh(new T.SphereGeometry(50, 32, 20), envM)); let envK = '';
  const inS = new T.Scene(); { const b = (c, x, y, z, w, h, d) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(...c), side: 2, toneMapped: false })); q.position.set(x, y, z); inS.add(q); }; b([.11, .085, .08], 0, 0, 0, 20, 12, 20); b([1.5, 1.2, .9], 0, 5.6, 0, 5, .1, 5); b([1.1, 1.05, 1.1], -9.6, 1, 2, .1, 5, 6); b([.6, .35, .3], 9.6, 0, -3, .1, 4, 8); }
  const envOf = k => { if (envs[k]) return envs[k]; const tm = ren.toneMapping, oe = ren.outputEncoding; let r; if (k === 'in') r = pm.fromScene(inS, .03); else { const [t, w] = k.split('|'); envM.set(t, w === '1'); r = pm.fromScene(envS, 0, .1, 200); } ren.toneMapping = tm; ren.outputEncoding = oe; return envs[k] = r.texture; };
  G.sky = (t, rain) => dome.set(t, rain);
  G.env = k => { const w = act('sky') ? k : ''; if (w === envK) return; envK = w; scene.environment = w ? envOf(w) : null; };
  // Các lớp vẽ chồng
  let W = 0, H = 0, A, B, D; const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const V3 = (...a) => ({ value: new T.Vector3(...a) }), M4 = () => ({ value: new T.Matrix4() }), N = v => ({ value: v });
  const U = { tC: N(null), tD: N(null), tA: N(null), tS: N(null), iP: M4(), P: M4(), cw: M4(), vp0: M4(), sM: M4(), res: { value: new T.Vector2() }, ao: N(0), vol: N(0), sunV: V3(), sunC: V3(), haze: { value: new T.Vector4() }, bl: N(0), me: V3(), meR: N(1.4), exp: N(1.04), lift: V3(), gain: V3(1, 1, 1), sat: N(1), con: N(1), vig: N(0), grain: N(0), steps: N(22) };
  const COM = `varying vec2 u;uniform sampler2D tC,tD,tA,tS;uniform mat4 iP,P,cw,vp0,sM;uniform vec2 res;uniform float ao,vol,bl,meR,exp,sat,con,vig,grain,steps;uniform vec3 sunV,sunC,me,lift,gain;uniform vec4 haze;
vec3 vp(vec2 q){ q=(floor(q*res)+.5)/res; float z=texture2D(tD,q).r; vec4 r=iP*vec4(q*2.-1.,z*2.-1.,1.); return r.xyz/r.w; }
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float b4(vec2 p){ vec2 a=mod(floor(p),4.), b=mod(a,2.), c=floor(a/2.); return ((b.x*2.+b.y*3.-4.*b.x*b.y)*4.+(c.x*2.+c.y*3.-4.*c.x*c.y)+.5)/16.; }
`;
  const mat = f => new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: COM + f, depthTest: false, depthWrite: false, toneMapped: false });
  const mA = mat(`#include <packing>
void main(){ vec2 c=(floor(u*res*.9999)+.5)/res; float z=texture2D(tD,c).r; vec3 p=vp(c); float o=1.,g=0.,n4=b4(gl_FragCoord.xy);
 if(ao>0.&&z<.99999){ vec2 px=1./res; vec3 r=vp(c+vec2(px.x,0.)),l=vp(c-vec2(px.x,0.)),t=vp(c+vec2(0.,px.y)),d=vp(c-vec2(0.,px.y)); vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l, dy=abs(t.z-p.z)<abs(d.z-p.z)?t-p:p-d; vec3 n=normalize(cross(dx,dy)); float s=0.;
  for(int i=0;i<16;i++){ float big=mod(float(i),2.), R=mix(.32,2.1,big), f=(float(i)+.5)/16., a=float(i)*2.39996+n4*6.2831853; float rr=R*P[1][1]*.5/max(-p.z,.3); vec2 q=c+vec2(cos(a)*res.y/res.x,sin(a))*min(rr,.22)*sqrt(f); vec3 e=vp(q)-p; float L=length(e); s+=max(0.,dot(n,e)/(L+1e-4)-.13)*(1.-smoothstep(R*.6,R*1.5,L)); }
  o=clamp(1.-1.8*s/16.*ao,0.,1.); o=mix(o,1.,smoothstep(45.,90.,-p.z)); }
 if(vol>0.){ vec3 c0=cw[3].xyz, d=(cw*vec4(p,1.)).xyz-c0; float L=min(length(d),52.); d=normalize(d); float st=L/steps, tt=st*n4, s=0.; for(int i=0;i<28;i++){ if(float(i)>=steps) break; vec4 q=sM*vec4(c0+d*tt,1.); vec3 e=q.xyz/q.w; float lit=1.; if(all(greaterThan(e.xy,vec2(.002)))&&all(lessThan(e.xy,vec2(.998)))&&e.z<1.) lit=step(e.z-.0006,unpackRGBAToDepth(texture2D(tS,e.xy))); s+=lit*st; tt+=st; }
  float ph=.035+.965*pow(max(dot(d,sunV)*.5+.5,0.),9.); g=s/52.*pow(s/max(L,.01),1.6)*ph*vol*1.25; }
 gl_FragColor=vec4(o,g,0.,1.); }`);
  const mB = mat(`void main(){ vec2 px=1./floor(res*.5); vec2 hp=.4/res; float z=-vp(u+hp).z,s=0.,g=0.,w=0.,h=0.; for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec2 q=u+(vec2(float(i),float(j))-1.5)*px; float d=-vp(q+hp).z, k=1./(.02+abs(d-z)/(z*.05+.02)); vec4 t=texture2D(tA,q); s+=t.r*k; w+=k; float k2=min(k,8.)+.6; g+=t.g*k2; h+=k2; } gl_FragColor=vec4(s/w,g/h,0.,1.); }`);
  const mC = mat(`vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){ const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); return clamp(O*fit(I*(c*exp/.6)),0.,1.); }
void main(){ vec3 c=texture2D(tC,u).rgb; float z=texture2D(tD,u).r; vec3 p=vp(u);
 if(bl>0.){ vec4 wp=cw*vec4(p,1.); float keep=smoothstep(meR,meR+1.2,distance(wp.xyz,me)); vec4 o=vp0*vec4(wp.xyz,1.); vec2 v=(u-(o.xy/o.w*.5+.5))*bl*keep; float l=length(v*res); if(o.w>0.&&l>.8){ v*=min(1.,res.y*.028/l); float j=ign(gl_FragCoord.xy)-.5; vec3 s=c; float w=1.; for(int i=0;i<8;i++){ vec2 q=u+v*((float(i)+.5+j)/8.-.5); vec3 e=(cw*vec4(vp(q),1.)).xyz; float k=smoothstep(meR,meR+.8,distance(e,me)); s+=texture2D(tC,q).rgb*k; w+=k; } c=s/w; } }
 vec4 a=texture2D(tA,u); float lum=dot(c,vec3(.3,.55,.15)); if(ao>0.) c*=mix(vec3(a.r)*mix(vec3(1.),vec3(1.05,1.,.97),1.-a.r),vec3(1.),smoothstep(.9,2.2,lum)*.75);
 if(haze.w>0.&&z<.99999) c=mix(c,haze.rgb,1.-1./pow(2.71828,max(0.,-p.z-14.)*haze.w)); if(vol>0.) c+=a.g*sunC;
 c=aces(c); c=c*gain+lift*(1.-c); c=mix(vec3(dot(c,vec3(.27,.6,.13))),c,sat); c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),con); vec2 q=(u-.5)*vec2(1.,.86); c*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.6);
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(vec3(.0031308),c)); c+=(ign(gl_FragCoord.xy)-.5)*(grain+1./255.); gl_FragColor=vec4(c,1.); }`);
  const mk = (w, h, o) => new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false, stencilBuffer: false, ...o });
  function alloc() { const s = ren.getDrawingBufferSize(new T.Vector2()), ms = lv() > 2 ? 4 : 2; if (A && s.x === W && s.y === H && A.samples === ms) return; [A, B, D].forEach(t => { t?.depthTexture?.dispose(); t?.dispose(); }); W = s.x; H = s.y; A = mk(W, H, { depthBuffer: true, samples: ms }); A.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); B = mk(Math.max(1, W >> 1), Math.max(1, H >> 1)); D = mk(Math.max(1, W >> 1), Math.max(1, H >> 1)); }
  const pass = (m, t) => { quad.material = m; ren.setRenderTarget(t); ren.render(qs, qc); }, VP = new T.Matrix4(), cp = new T.Vector3(1e9, 0, 0); let cut = true;
  const LOOK = { day: [[.0, .004, .012], [1.03, 1.0, .97], 1.1, .16, .16], dusk: [[.012, .004, .03], [1.07, 1.0, .93], 1.12, .2, .24], night: [[.0, .008, .03], [.98, 1.0, 1.06], 1.04, .2, .3], in: [[.012, .004, .01], [1.03, 1.0, .965], 1.06, .14, .2], party: [[.014, 0, .03], [1.03, .98, 1.05], 1.14, .2, .28] };
  // st: { t giờ, rain, out ngoài trời, me vị trí người chơi, r bán kính không nhòe, look }
  G.render = (st, dt = .016) => {
    const L = lv(), out = st.out, P = SKYP[st.t]; GU.uNoise.value = act('noise') ? 1 : 0; GU.uRough.value = act('rough') ? 1 : 0; GU.uSSS.value = act('sss') ? 1 : 0; GU.uWet.value = out && st.rain && act('rough') ? 1 : 0; GU.uTaps.value = L > 2 ? 20 : 14;
    const sc = sun.shadow.camera, span = sc.right - sc.left; GU.uSoft.value = act('soft') ? (sc.far - sc.near) * (out ? (st.t === 'day' ? .02 : .022) : .09) / span : 0; GU.uSearch.value = Math.min(.03, (out ? .34 : .16) / span);
    if (!L || G.off) { ren.setRenderTarget(null); ren.render(scene, cam); cut = true; return; }
    alloc(); const tm = ren.toneMapping, ar = ren.shadowMap.autoUpdate; ren.toneMapping = T.NoToneMapping; ren.setRenderTarget(A); ren.render(scene, cam); ren.shadowMap.autoUpdate = false;
    U.tC.value = A.texture; U.tD.value = A.depthTexture; U.res.value.set(W, H); U.iP.value.copy(cam.projectionMatrixInverse); U.P.value.copy(cam.projectionMatrix); U.cw.value.copy(cam.matrixWorld); U.tS.value = sun.shadow.map?.texture || null; U.sM.value.copy(sun.shadow.matrix); U.sunV.value.copy(sunDir(st.t));
    U.vol.value = act('vol') && out && st.t !== 'night' && !st.rain && U.tS.value ? (st.t === 'dusk' ? 1 : .55) : 0; U.sunC.value.set(...P.s).multiplyScalar(st.t === 'dusk' ? .4 : .3); U.steps.value = L > 2 ? 24 : 12; U.ao.value = act('ao') ? 1 : 0;
    const hz = act('sky') && out ? (st.rain ? .009 : st.t === 'day' ? .0009 : .0013) : 0; U.haze.value.set(...(st.t === 'dusk' ? [.72, .4, .36] : st.t === 'day' ? [.68, .8, .92] : [.035, .035, .065]), hz); if (st.rain && st.t !== 'night') U.haze.value.set(.42, .44, .5, hz);
    if (cp.distanceTo(cam.position) > 3) cut = true; cp.copy(cam.position); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.bl.value = act('blur') && !cut ? Math.min(1, .011 / Math.max(.006, dt)) : 0; if (cut) U.vp0.value.copy(VP); cut = false; U.me.value.copy(st.me).y += .9; U.meR.value = st.r;
    if (U.ao.value || U.vol.value) { pass(mA, B); U.tA.value = B.texture; pass(mB, D); U.tA.value = D.texture; } else U.tA.value = null;
    const g = act('grade') ? LOOK[st.look] : [[0, 0, 0], [1, 1, 1], 1, 0, 0]; U.lift.value.set(...g[0]); U.gain.value.set(...g[1]); U.sat.value = g[2]; U.con.value = g[3]; U.vig.value = g[4]; U.grain.value = act('grade') ? .012 : 0; U.exp.value = ren.toneMappingExposure * (out ? { day: .76, dusk: .84, night: 1.15 }[st.t] : 1);
    pass(mC, null); U.vp0.value.copy(VP); ren.toneMapping = tm; ren.shadowMap.autoUpdate = ar;
  };
  // Tự giảm khi máy đuối
  let n = 0, sum = 0; G.meter = raw => { if (raw > .25 || G.pick !== 'auto') { n = sum = 0; return false; } sum += raw; if (++n < 90) return false; const a = sum / n; n = sum = 0; if (a > .03 && G.tier > 0) { G.tier--; return true; } return false; };
  G.set = (k, v) => { on[k] = v; save(); }; G.choose = v => { G.pick = v; if (v === 'auto') G.tier = !ok2 ? 0 : coarse ? 2 : 3; save(); }; return G;
}
// Tán lá: nhiều cụm lá nhỏ quay ra ngoài, có lỗ hở nên nắng lọt qua được
function leafTex() { const t = canvasTex(256, 256, (c, w) => { c.clearRect(0, 0, w, w); let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 92, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, l = 17 + r() * 13, k = 150 + r() * 105; c.save(); c.translate(x, y); c.rotate(a + (r() - .5) * 2); c.fillStyle = `rgb(${k * .92 | 0},${k | 0},${k * .8 | 0})`; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l * .62, l, 0); c.quadraticCurveTo(0, l * .62, -l, 0); c.fill(); c.strokeStyle = 'rgba(255,255,220,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); c.restore(); } }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; }
function leafMesh(list, g) { // [màu, x, y, z, rx, ry, rz]
  const P = [], N = [], U = [], C = [], c = new T.Color(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3(); let s = 4242; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [col, x, y, z, sx, sy, sz] of list) for (let i = 0; i < 44; i++) { const v = 1 - 2 * (i + .5) / 44, h = Math.sqrt(1 - v * v), t = i * 2.39996 + x; n.set(Math.cos(t) * h, v, Math.sin(t) * h); const k = .72 + r() * .38; q.set(x + n.x * sx * k, y + n.y * sy * k, z + n.z * sz * k); const e = (.36 + r() * .2) * sx; a.set(r() - .5, r() - .5, r() - .5).cross(n).normalize(); b.crossVectors(n, a).addScaledVector(n, (r() - .5) * 1.1).normalize(); c.set(col).multiplyScalar(.72 + .3 * (v * .5 + .5) + r() * .22); for (const [i1, j1] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(q.x + (a.x * i1 + b.x * j1) * e, q.y + (a.y * i1 + b.y * j1) * e, q.z + (a.z * i1 + b.z * j1) * e); N.push(n.x, n.y * .8 + .25, n.z); U.push(i1 * .5 + .5, j1 * .5 + .5); C.push(c.r, c.g, c.b); } }
  const o = new T.BufferGeometry(); for (const [k, v, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) o.setAttribute(k, new T.Float32BufferAttribute(v, z)); const t = leafTex(), m = tag(new T.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: .42, side: 2, roughness: .62 }), { LEAF: '' }), h = put(o, m, 0, 0, 0, g); h.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .42, side: 2 }); return h;
}
