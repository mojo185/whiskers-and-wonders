// Dunne WebGL2-laag: sprites in batches, spiegelend water en licht-nabewerking.
const SPRITE_VS = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec2 uv; layout(location=2) in vec4 col; layout(location=3) in vec3 fx;
uniform vec4 view; out vec2 vUv; out vec4 vCol; out vec3 vFx;
void main(){ vUv=uv; vCol=col; vFx=fx; gl_Position=vec4(p.x*view.x+view.z, p.y*view.y+view.w, 0., 1.); }`;
const SPRITE_FS = `#version 300 es
precision mediump float; uniform sampler2D tex; uniform vec3 fogCol; in vec2 vUv; in vec4 vCol; in vec3 vFx; out vec4 o;
void main(){ vec4 t=texture(tex,vUv,vFx.y); vec3 c=mix(t.rgb*vCol.rgb, fogCol*t.a, vFx.x); o=vec4(c, t.a*vFx.z)*vCol.a; }`;
const QUAD_VS = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const BRIGHT_FS = `#version 300 es
precision mediump float; uniform sampler2D tex; uniform vec2 px; in vec2 uv; out vec4 o;
void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i%2==0?-1.:1., i<2?-1.:1.); c+=texture(tex,uv+d*px).rgb; } c*=.25;
 float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.62,1.05,l),1.); }`;
const BLUR_FS = `#version 300 es
precision mediump float; uniform sampler2D tex; uniform vec2 px; in vec2 uv; out vec4 o;
void main(){ vec3 c=texture(tex,uv).rgb*.2; c+=(texture(tex,uv+px*1.4).rgb+texture(tex,uv-px*1.4).rgb)*.18; c+=(texture(tex,uv+px*3.3).rgb+texture(tex,uv-px*3.3).rgb)*.13; c+=(texture(tex,uv+px*5.6).rgb+texture(tex,uv-px*5.6).rgb)*.09; o=vec4(c,1.); }`;
const RAYS_FS = `#version 300 es
precision mediump float; uniform sampler2D tex; uniform vec2 sun; in vec2 uv; out vec4 o;
void main(){ vec2 d=(sun-uv)/26.; vec2 q=uv; vec3 c=vec3(0.); float w=1.; for(int i=0;i<22;i++){ q+=d; c+=texture(tex,q).rgb*w; w*=.94; } o=vec4(c/13.,1.); }`;
const WATER_FS = `#version 300 es
precision highp float; uniform sampler2D tex; uniform vec2 res; uniform float line, bottom, t, wx, px; uniform vec2 span; out vec4 o;
void main(){ vec2 s=gl_FragCoord.xy/res; if(s.x<span.x||s.x>span.y||s.y>line) discard;
 float d=clamp((line-s.y)/max(.001,line-bottom),0.,1.); float x=s.x*px+wx;
 float r=sin(x*.05+t*1.7+d*22.)*.5+sin(x*.021-t*1.1+d*41.)*.5;
 vec4 m=texture(tex,vec2(s.x+r*.006*(.3+d), line+(line-s.y)*1.7+r*.008));
 vec3 base=mix(vec3(.16,.62,.66),vec3(.03,.20,.36),d);
 vec3 c=mix(base,m.rgb,.52-.2*d);
 float g=smoothstep(.93,1.,sin(x*.09+t*.9+sin(d*30.+t)*2.)*sin(d*46.-t*1.3+x*.012)); c+=g*vec3(.75,.95,.9)*(1.-d*.6);
 c+=smoothstep(.05,0.,d)*vec3(.45,.6,.55);
 o=vec4(c,.15); }`;
const FINAL_FS = `#version 300 es
precision highp float; uniform sampler2D tex, glow, rays; uniform vec2 res, hero, wave; uniform float heroR, waveR, full, t, fxOn, asp; in vec2 uv; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec4 s=texture(tex,uv); vec3 c=s.rgb; vec2 a=vec2(asp,1.);
 vec2 dw=(uv-wave)*a, dh=(uv-hero)*a; float an=atan(dw.y,dw.x);
 float lw=length(dw)+.025*sin(an*7.+t*2.)+.015*sin(an*17.-t*3.);
 float w=max(full, smoothstep(waveR,waveR-.22,lw)*step(.001,waveR));
 float hr=heroR*(1.+.03*sin(t*1.6)); float hc=smoothstep(hr,hr*.35,length(dh)+.012*sin(atan(dh.y,dh.x)*6.+t));
 float k=clamp(max(max(w,hc*.9),s.a),0.,1.);
 float l=dot(c,vec3(.3,.59,.11));
 // betoverde schemering: koel, stil en maanverlicht
 vec3 dusk=l<.5?mix(vec3(.035,.05,.13),vec3(.34,.44,.62),l*2.):mix(vec3(.34,.44,.62),vec3(.86,.92,1.),l*2.-1.);
 dusk=mix(dusk,c*vec3(.72,.84,1.05),.16)*.92;
 vec3 g=texture(glow,uv).rgb, r=texture(rays,uv).rgb;
 vec3 lw1=clamp((g*.42+r*vec3(1.,.84,.55)*.26)*fxOn,0.,1.); vec3 warm=c+lw1*(1.-c*.92); vec3 lc=clamp((vec3(dot(g,vec3(.33)))*vec3(.5,.62,.9)*.3+g*.1+dot(r,vec3(.33))*vec3(.45,.6,.95)*.22)*fxOn,0.,1.); vec3 cold=dusk+lc*(1.-dusk);
 c=mix(cold,warm,k);
 float edge=exp(-pow((lw-waveR+.05)/.035,2.))*step(.001,waveR)*(1.-full); c+=edge*vec3(1.,.82,.45)*.9;
 c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.35); // zacht contrast
 float v=length((uv-.5)*vec2(1.05,1.)); c*=1.-smoothstep(.42,.95,v)*.5;
 c+=(h(uv*res+t)-.5)/160.;
 o=vec4(c,1.); }`;

const F = 11, MAX = 1500;
export function createGL(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const compile = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const cache = {};
    return { p, u: (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  };
  const P = { sprite: compile(SPRITE_VS, SPRITE_FS), bright: compile(QUAD_VS, BRIGHT_FS), blur: compile(QUAD_VS, BLUR_FS), rays: compile(QUAD_VS, RAYS_FS), water: compile(QUAD_VS, WATER_FS), final: compile(QUAD_VS, FINAL_FS) };
  const data = new Float32Array(MAX * 4 * F), vao = gl.createVertexArray(), empty = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [[2, 0], [2, 2], [4, 4], [3, 8]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, o * 4); });
  const idx = new Uint16Array(MAX * 6);
  for (let i = 0; i < MAX; i++) idx.set([0, 1, 2, 0, 2, 3].map((k) => k + i * 4), i * 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let count = 0, cur = null, keep = 0, W = 0, H = 0, T = {};
  const view = [1, 1, 0, 0];

  function texture(source, { repeat = false, mip = true } = {}) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function update(t, source) { flush(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); cur = null; }
  function target(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  function resize(w, h) {
    if (w === W && h === H) return;
    for (const k in T) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); }
    W = w; H = h; const d = (n) => [Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))];
    T = { scene: target(w, h), copy: target(w, h), a: target(...d(4)), b: target(...d(8)), c: target(...d(8)), r: target(...d(6)) };
  }
  function flush() {
    if (!count) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 4 * F);
    gl.bindTexture(gl.TEXTURE_2D, cur); gl.drawElements(gl.TRIANGLES, count * 6, gl.UNSIGNED_SHORT, 0); count = 0;
  }
  function spriteState() {
    gl.useProgram(P.sprite.p); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND);
    gl.uniform4fv(P.sprite.u('view'), view); gl.uniform1i(P.sprite.u('tex'), 0); cur = null; gl.blendColor(0, 0, 0, keep);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.CONSTANT_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  function begin(v, fog) {
    view.splice(0, 4, ...v); keep = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, T.scene.f); gl.viewport(0, 0, W, H);
    gl.clearColor(0.4, 0.6, 0.7, 0); gl.clear(gl.COLOR_BUFFER_BIT); spriteState(); gl.uniform3fv(P.sprite.u('fogCol'), fog);
  }
  function setView(v) { flush(); view.splice(0, 4, ...v); gl.uniform4fv(P.sprite.u('view'), view); }
  function setKeep(k) { if (k === keep) return; flush(); keep = k; gl.blendColor(0, 0, 0, k); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.CONSTANT_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
  // vier hoeken: linksboven, rechtsboven, rechtsonder, linksonder
  function quad(tex, q, uv, r, g, b, a, fog, blur, solid) {
    if (tex !== cur || count >= MAX) { flush(); cur = tex; }
    let o = count * 4 * F;
    for (let i = 0; i < 4; i++) {
      data[o++] = q[i * 2]; data[o++] = q[i * 2 + 1];
      data[o++] = i === 0 || i === 3 ? uv[0] : uv[2]; data[o++] = i < 2 ? uv[1] : uv[3];
      data[o++] = r; data[o++] = g; data[o++] = b; data[o++] = a; data[o++] = fog; data[o++] = blur; data[o++] = solid;
    }
    count++;
  }
  const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  function water(o) {
    flush(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.scene.f); bind(0, T.copy.t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
    const p = P.water; gl.useProgram(p.p); gl.bindVertexArray(empty); gl.disable(gl.BLEND);
    gl.uniform1i(p.u('tex'), 0); gl.uniform2f(p.u('res'), W, H);
    for (const k of ['line', 'bottom', 't', 'wx', 'px']) gl.uniform1f(p.u(k), o[k]);
    for (const s of o.spans) { gl.uniform2f(p.u('span'), s[0], s[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    spriteState();
  }
  function pass(prog, to, tex, set) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : H);
    gl.useProgram(prog.p); bind(0, tex); gl.uniform1i(prog.u('tex'), 0); set?.(prog); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function finish(o) {
    flush(); gl.disable(gl.BLEND); gl.bindVertexArray(empty);
    if (o.fx) {
      pass(P.bright, T.a, T.scene.t, (p) => gl.uniform2f(p.u('px'), 1 / W, 1 / H));
      pass(P.blur, T.b, T.a.t, (p) => gl.uniform2f(p.u('px'), 1 / T.b.w, 0));
      pass(P.blur, T.c, T.b.t, (p) => gl.uniform2f(p.u('px'), 0, 1 / T.b.h));
      pass(P.rays, T.r, T.a.t, (p) => gl.uniform2fv(p.u('sun'), o.sun));
    }
    pass(P.final, null, T.scene.t, (p) => {
      bind(1, T.c.t); gl.uniform1i(p.u('glow'), 1); bind(2, T.r.t); gl.uniform1i(p.u('rays'), 2); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(p.u('res'), W, H); gl.uniform2fv(p.u('hero'), o.hero); gl.uniform2fv(p.u('wave'), o.wave);
      gl.uniform1f(p.u('heroR'), o.heroR); gl.uniform1f(p.u('waveR'), o.waveR); gl.uniform1f(p.u('full'), o.full);
      gl.uniform1f(p.u('t'), o.t % 1000); gl.uniform1f(p.u('fxOn'), o.fx ? 1 : 0); gl.uniform1f(p.u('asp'), W / H);
    });
  }
  return { gl, texture, update, resize, begin, setView, setKeep, quad, water, finish };
}
