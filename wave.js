/* الموجة المتحركة في الخلفية. لكل لون ثلاث درجات: الساطع فوق، والأوسط، والغامق تحت */
window.WAVE = (() => {
  const colors = [
    { ar: "فضي", en: "Silver", rgb: [[226, 232, 240], [140, 150, 168], [52, 58, 74]] },
    { ar: "ذهبي", en: "Gold", rgb: [[255, 222, 92], [214, 152, 20], [104, 58, 4]] },
    { ar: "أخضر فاتح", en: "Lime", rgb: [[214, 250, 96], [112, 176, 30], [28, 84, 14]] },
    { ar: "وردي", en: "Pink", rgb: [[255, 190, 214], [228, 92, 146], [120, 22, 74]] },
    { ar: "أخضر", en: "Green", rgb: [[110, 244, 140], [22, 150, 62], [2, 66, 34]] },
    { ar: "بنفسجي", en: "Violet", rgb: [[214, 170, 255], [126, 72, 214], [46, 14, 122]] },
    { ar: "تركوازي", en: "Turquoise", rgb: [[110, 255, 240], [6, 164, 178], [0, 66, 104]] },
    { ar: "أزرق", en: "Blue", rgb: [[0, 212, 255], [0, 104, 246], [8, 10, 176]] },
    { ar: "أرجواني", en: "Purple", rgb: [[255, 150, 250], [176, 40, 190], [76, 4, 108]] },
    { ar: "برتقالي", en: "Orange", rgb: [[255, 214, 100], [236, 118, 16], [134, 34, 4]] },
    { ar: "بني", en: "Brown", rgb: [[236, 190, 136], [146, 88, 44], [58, 26, 12]] },
    { ar: "أحمر", en: "Red", rgb: [[255, 132, 112], [212, 28, 44], [94, 2, 26]] },
  ];
  const canvas = document.querySelector("#wave");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  const FIRST = 7; // يبدأ بالأزرق الأصلي
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GLIDE = 45; // ثواني لكل لون في الوضع التلقائي
  let choice = -1; // -1 تلقائي
  let current = colors[FIRST].rgb.map((c) => c.slice());
  let last = 0, clock = 20, elapsed = 0;
  let introAt = 0;
  const READY = { ribbon: 1, glow: 1, shape: 0, soft: 0, tint: 1, dim: 0, since: 9 };
  let stage = { ...READY };
  const ramp = (t, a, b) => { const v = Math.min(1, Math.max(0, (t - a) / (b - a))); return v * v * (3 - 2 * v); };
  const line = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // التوقيت بالثواني، مأخوذ من تشغيل الجهاز نفسه
  const introState = (t) => ({
    ribbon: line(t, -0.1, 1.6), glow: line(t, 1.85, 5.2), tint: ramp(t, 1.9, 4), since: t,
    dim: ramp(t, 5.25, 6) * (1 - ramp(t, 8.6, 10.4)),
    soft: ramp(t, 5.82, 5.98) * (1 - ramp(t, 8.55, 8.72)), shape: 1 - ramp(t, 8.6, 10.6),
  });

  const target = () => {
    if (choice >= 0) return colors[choice].rgb;
    return colors[(FIRST + Math.floor(elapsed / GLIDE)) % 12].rgb;
  };
  // أفتح شيء الساعة 10 الصبح، وأغمق شيء 2 بالليل، مثل الجهاز
  const daylight = () => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const night = Math.abs(((h - 2 + 36) % 24) - 12) / 12; // 1 عند 2 بالليل
    return 1.06 - 0.16 * night;
  };
  const api = {
    colors,
    // التشغيل: ظلام، ثم شريط فضي، ثم تنوّر الخلفية، ثم تاخذ الموجة شكل القائمة
    intro() { if (!still) { introAt = performance.now(); stage = { ribbon: 0, glow: 0, shape: 1, soft: 0, tint: 0, dim: 0, since: 0 }; } },
    settle() { introAt = 0; },
    set(i) { choice = i; if (still && gl) requestAnimationFrame(draw); },
  };
  if (!gl) return api;

  const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fragment = `
    precision highp float;
    uniform vec2 size; uniform float t; uniform float light;
    uniform vec3 high; uniform vec3 mid; uniform vec3 deep;
    uniform float ribbon; uniform float glow; uniform float shape; uniform float soft; uniform float tint; uniform float dim; uniform float since;
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    // المنحنى الأساسي: ينزل من اليسار وتحت الوسط ثم يطلع يمين
    float curve(float x){
      float d=x-.40;
      return .765-(d<0.?.86:.50)*d*d+.022*sin(x*3.2+t*.17)+.014*sin(x*6.1-t*.13);
    }
    // شريط التشغيل: عريض يسار، يرتفع في الوسط ثم ينزل يمين
    float early(float x){
      return .562+.057*x+.061*sin(4.32*x-.431*since-2.24)-.0127*min(since,6.);
    }
    // جزيئات خفيفة حول الموجة
    float dust(vec2 p,float cells,float speed,float radius,float keep,float seed){
      vec2 g=vec2(p.x*size.x/size.y,p.y)*cells+vec2(-t*speed,sin(t*.05+seed)*.4);
      vec2 id=floor(g), f=fract(g)-.5;
      float h=hash(id+seed);
      vec2 o=(vec2(hash(id+seed+3.1),hash(id+seed+8.7))-.5)*.8;
      float blink=.3+.7*pow(.5+.5*sin(t*(.5+h*1.4)+h*50.),2.);
      return step(keep,h)*blink*smoothstep(radius,radius*.25,length(f-o));
    }
    void main(){
      vec2 p=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
      // الإضاءة: سماوي ساطع فوق الوسط، وغامق أسفل اليسار
      vec2 q=(p-vec2(.6,.06))*vec2(1.,1.15);
      vec3 c=mix(deep,mid,smoothstep(-.15,.95,p.x*.75+(1.-p.y)*.55));
      c=mix(c,high,exp(-dot(q,q)*5.2)*.95);
      c*=.62+.38*smoothstep(-.05,.3,p.x);
      // وقت التحذير يظلم أعلى الشاشة
      vec2 b=(p-vec2(.58,1.1))*vec2(1.1,1.5);
      c+=mix(mid,high,.45)*exp(-dot(b,b)*3.)*.6*max(shape,dim);
      c*=glow*mix(1.,smoothstep(.36,1.,p.y),dim);
      float y=mix(curve(p.x),early(p.x),shape), away=abs(p.x-.47);
      vec3 warm=mix(vec3(.62),high,tint), pale=mix(vec3(.5),mid,tint);
      float blur=1.+soft*9.;
      // الغشاء الشفاف العريض يمين
      float top=y-.2*smoothstep(.3,1.05,p.x)-.01;
      c+=high*.13*(1.-shape)*(1.-soft)*smoothstep(top-.012,top+.03,p.y)*smoothstep(y+.03,top,p.y)*smoothstep(.35,1.,p.x);
      // خيوط الحرير: حافة حادة من جهة وذيل ناعم من الجهة الثانية
      float silk=0., veil=0.;
      for(int i=0;i<9;i++){
        float k=float(i)/8.;
        float fan=mix(.012+.3*away*away+.055*away,.034+.042*pow(1.-p.x,3.)+.012*p.x,shape);
        float s=y+(k-.5)*2.*fan*mix(sin(1.1+k*2.4+t*.06),1.,shape)+(.007+.011*shape*sin(k*3.14159))*sin(p.x*mix(9.,5.+k*3.,shape)+k*7.+t*.24);
        // كل خيط يطلع بوقته، قطعة قطعة
        float born=smoothstep(0.,.35,ribbon*1.5-.35*fract(k*4.7)-.35*(.5+.5*sin(p.x*7.+k*11.)));
        float d=(p.y-s)*(mod(float(i),2.)<.5?1.:-1.);
        float shine=.25+.75*pow(.5+.5*sin(p.x*(4.5+k*2.)-t*(.14+k*.05)+k*5.),2.);
        silk+=(1.-shape*.82)*born*shine*(d>0.?exp(-d*190./blur):exp(d*620./blur/blur))/(1.+soft*1.5);
        veil+=(1.-shape*.7)*born*shine*(d>0.?exp(-d*22.):exp(d*620./blur/blur)*soft);
      }
      float hot=exp(-pow((p.x-.2-.03*sin(t*.11))*5.5,2.))+.8*exp(-pow((p.x-.66+.05*sin(t*.09))*4.,2.));
      // جسم الشريط في التشغيل: قماش شفاف له حافتين
      float half_=.040+.045*pow(1.-p.x,3.)+.014*p.x, cloth=0.;
      for(int i=0;i<5;i++){
        float k=float(i), a=p.x*(3.1+k*.9)-since*(.32+k*.05)+k*2.1;
        float w=half_*(.34+.3*(.5+.5*sin(a*1.3+k))), m=y+(half_-w)*sin(a);
        float d=(p.y-m)/w*(mod(k,2.)<.5?1.:-1.), e=.0035*blur/w;
        float fold=smoothstep(1.+e,1.-e,abs(d));
        float lit=.14+.86*pow(.5+.5*sin(p.x*(3.7+k*1.3)-since*.35+k*4.),1.5);
        float born=smoothstep(0.,.45,ribbon*1.45-.9*(.5+.5*sin(p.x*(6.+k)+k*2.6)));
        cloth+=fold*lit*born*(.2+.3*pow(clamp(.5-.5*d,0.,1.),2.)+1.1*exp(-abs(d+1.)*w*(420./blur)));
      }
      c+=mix(warm,vec3(1.),.35)*cloth*.42*shape*(1.-soft*.25);
      c+=mix(warm,vec3(1.),.55)*silk*(.17+.2*hot*(1.-shape*.4));
      c+=mix(pale,warm,.7)*veil*(.05+.035*hot)*(1.-shape*.45);
      float calm=max(1.-shape,smoothstep(5.,5.5,since))*(1.-soft);
      float near=exp(-pow((p.y-y+.05)*6.2,2.));
      float ends=.45+.55*smoothstep(.12,.5,away);
      float grain=dust(p,38.,.10,.075,.42,1.)+dust(p,24.,.15,.062,.4,5.)*1.2;
      c+=vec3(.86,.96,1.)*grain*near*ends*calm;
      c+=mix(high,vec3(1.),.5)*dust(p,13.,.12,.1,.3,9.)*exp(-pow((p.y-y)*9.,2.))*smoothstep(.22,.47,away)*.6*calm;
      c*=light;
      c+=(hash(gl_FragCoord.xy)-.5)/160.;
      gl_FragColor=vec4(c,1.);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return api;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  const u = { size: at("size"), t: at("t"), light: at("light"), high: at("high"), mid: at("mid"), deep: at("deep") };
  const stages = Object.keys(READY).map((name) => [name, at(name)]);

  // الأيقونات تاخذ لونها من الخلفية مثل الجهاز
  let painted = -1000;
  function paint(now) {
    if (now - painted < 400) return;
    painted = now;
    const light = (amount) => `rgb(${current[0].map((v) => Math.round(v + (255 - v) * amount)).join()})`;
    const style = document.documentElement.style;
    style.setProperty("--tint", light(0.12));
    style.setProperty("--lit", light(0.62));
  }

  function resize() {
    const scale = Math.min(1, 1440 / Math.max(innerWidth, innerHeight));
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (still) requestAnimationFrame(draw);
  }
  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    elapsed += dt;
    const goal = target();
    const step = still ? 1 : 1 - Math.exp(-dt * (choice < 0 ? 0.12 : 1.4));
    current = current.map((c, j) => c.map((v, i) => v + (goal[j][i] - v) * step));
    paint(now);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform1f(u.t, clock);
    [u.high, u.mid, u.deep].forEach((at, j) => gl.uniform3f(at, ...current[j].map((v) => v / 255)));
    if (introAt) stage = introState((performance.now() - introAt) / 1000);
    else for (const name in READY) stage[name] += (READY[name] - stage[name]) * (1 - Math.exp(-dt * 3.2));
    for (const [name, place] of stages) gl.uniform1f(place, stage[name]);
    gl.uniform1f(u.light, daylight());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
  return api;
})();
