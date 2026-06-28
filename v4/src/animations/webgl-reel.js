// webgl-reel.js — full-screen WebGL "film reel": scroll crossfades brand photos
// with liquid displacement + chromatic shift. Sticky stage drives progress.

const VERT = `attribute vec2 p; varying vec2 vUv;
void main(){ vUv = p*0.5+0.5; vUv.y = 1.0-vUv.y; gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform float uProg, uTime;
uniform vec2 uRes, uMouse, uImgA, uImgB;
vec2 cover(vec2 uv, vec2 img){
  float rS = uRes.x/uRes.y, rI = img.x/img.y;
  vec2 s = rS < rI ? vec2(rI/rS, 1.0) : vec2(1.0, rS/rI);
  return (uv-0.5)/s+0.5;
}
void main(){
  vec2 m = (uMouse-0.5);
  float disp = uProg*(1.0-uProg)*4.0;                 // 0 at ends, ~1 mid-transition
  float wave = sin(vUv.y*7.0 + uTime*0.4) * 0.05 * disp;
  vec2 d = vec2(wave, wave*0.4);
  vec2 uvA = cover(vUv, uImgA) + d + m*0.018*(1.0-uProg);
  vec2 uvB = cover(vUv, uImgB) - d + m*0.018*uProg;
  float ab = 0.012*disp;
  vec3 a = vec3(texture2D(uA,uvA+vec2(ab,0.)).r, texture2D(uA,uvA).g, texture2D(uA,uvA-vec2(ab,0.)).b);
  vec3 b = vec3(texture2D(uB,uvB+vec2(ab,0.)).r, texture2D(uB,uvB).g, texture2D(uB,uvB-vec2(ab,0.)).b);
  vec3 col = mix(a, b, smoothstep(0.0,1.0,uProg));
  float vig = smoothstep(1.15, 0.35, distance(vUv, vec2(0.5)));
  col *= mix(0.78, 1.0, vig);                          // cinematic vignette
  gl_FragColor = vec4(col, 1.0);
}`;

const clamp = (v,a,b)=>Math.min(Math.max(v,a),b);

function sh(gl,t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null;}return o;}

export function initReel() {
  const wrap = document.querySelector('[data-reel-wrap]');
  const canvas = document.querySelector('[data-reel-canvas]');
  const frames = [...document.querySelectorAll('.reel__frame')];
  if (!wrap || !canvas || !frames.length) return;
  const srcs = frames.map(f => f.dataset.img);

  const gl = canvas.getContext('webgl', { antialias:true });
  if (!gl) { wrap.classList.add('reel--nogl'); return; } // CSS fallback shows frames over plain bg

  const vs = sh(gl,gl.VERTEX_SHADER,VERT), fs = sh(gl,gl.FRAGMENT_SHADER,FRAG);
  if(!vs||!fs){ wrap.classList.add('reel--nogl'); return; }
  const prog = gl.createProgram(); gl.attachShader(prog,vs); gl.attachShader(prog,fs); gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U={A:gl.getUniformLocation(prog,'uA'),B:gl.getUniformLocation(prog,'uB'),prog:gl.getUniformLocation(prog,'uProg'),
    time:gl.getUniformLocation(prog,'uTime'),res:gl.getUniformLocation(prog,'uRes'),mouse:gl.getUniformLocation(prog,'uMouse'),
    imgA:gl.getUniformLocation(prog,'uImgA'),imgB:gl.getUniformLocation(prog,'uImgB')};

  const tex = srcs.map(()=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    // 1px placeholder
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([20,30,26])); return t; });
  const wh = srcs.map(()=>[1,1]);
  srcs.forEach((src,i)=>{ const im=new Image(); im.crossOrigin='anonymous'; im.onload=()=>{ gl.bindTexture(gl.TEXTURE_2D,tex[i]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    wh[i]=[im.naturalWidth,im.naturalHeight]; }; im.src=src; });

  const resize=()=>{ const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(innerWidth*dpr); canvas.height=Math.round(innerHeight*dpr); };
  resize(); addEventListener('resize',resize);

  const mouse=[0.5,0.5], mt=[0.5,0.5];
  addEventListener('mousemove',e=>{ mt[0]=e.clientX/innerWidth; mt[1]=1-e.clientY/innerHeight; },{passive:true});

  const N=srcs.length;
  const render=(now)=>{
    const t=now/1000;
    const scrollable=wrap.offsetHeight-innerHeight;
    const p=clamp(-wrap.getBoundingClientRect().top/Math.max(1,scrollable),0,1);
    const g=p*(N-1);
    const i=clamp(Math.floor(g),0,N-2);
    const f=clamp(g-i,0,1);
    mouse[0]+=(mt[0]-mouse[0])*0.06; mouse[1]+=(mt[1]-mouse[1])*0.06;

    gl.viewport(0,0,canvas.width,canvas.height); gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex[i]); gl.uniform1i(U.A,0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tex[i+1]); gl.uniform1i(U.B,1);
    gl.uniform1f(U.prog,f); gl.uniform1f(U.time,t);
    gl.uniform2f(U.res,canvas.width,canvas.height); gl.uniform2f(U.mouse,mouse[0],mouse[1]);
    gl.uniform2f(U.imgA,wh[i][0],wh[i][1]); gl.uniform2f(U.imgB,wh[i+1][0],wh[i+1][1]);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);

    // overlay text fade per chapter
    for(let k=0;k<N;k++){ const dist=Math.abs(g-k); const op=1-Math.min(dist/0.6,1);
      const fr=frames[k]; fr.style.opacity=op.toFixed(3);
      fr.style.transform='translateY('+((g-k)*40).toFixed(1)+'px)';
      fr.style.pointerEvents = op>0.5 ? 'auto':'none';
    }
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}
