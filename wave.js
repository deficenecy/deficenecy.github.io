/*
  خلفية الجهاز: إضاءة ملونة، وشريط قماش شفاف يمشي وينطوي، وجزيئات تبرق حوله.
  الألوان والحركة مقاسة من تسجيل للجهاز نفسه.
  كل لون عشر نقاط من الشاشة: [أحمر، أخضر، أزرق] بترتيب SPOTS
*/
window.WAVE = (() => {
  const SPOTS = [.25, .04, .58, .08, .99, .10, .02, .85, .30, .93, .60, .94, .63, .75, .99, .78, .03, .20, .60, .35];
  const colors = [
    { ar: "فضي", en: "Silver", rgb: [[92, 114, 123], [102, 126, 134], [76, 108, 116], [88, 90, 104], [103, 108, 123], [107, 116, 137], [80, 94, 108], [77, 98, 115], [77, 95, 105], [75, 97, 110]], chip: "#c9ced6" },
    { ar: "ذهبي", en: "Gold", rgb: [[139, 139, 39], [153, 150, 47], [118, 117, 28], [138, 122, 31], [154, 133, 42], [160, 139, 47], [133, 110, 26], [133, 122, 34], [115, 112, 22], [122, 102, 19]], chip: "#d8b81e" },
    { ar: "أخضر فاتح", en: "Lime", rgb: [[83, 110, 26], [95, 131, 37], [55, 87, 16], [91, 115, 32], [111, 140, 46], [119, 143, 51], [91, 112, 31], [101, 116, 28], [70, 89, 16], [67, 96, 17]], chip: "#7fb51c" },
    { ar: "وردي", en: "Pink", rgb: [[151, 61, 86], [164, 84, 102], [120, 63, 73], [152, 83, 100], [172, 111, 124], [170, 125, 133], [146, 102, 108], [138, 103, 111], [126, 42, 66], [131, 70, 84]], chip: "#e2688c" },
    { ar: "أخضر", en: "Green", rgb: [[22, 66, 21], [31, 86, 28], [17, 73, 13], [18, 59, 17], [27, 77, 27], [35, 94, 33], [24, 82, 23], [24, 87, 21], [12, 48, 8], [16, 69, 16]], chip: "#177a1c" },
    { ar: "بنفسجي", en: "Violet", rgb: [[72, 59, 109], [98, 79, 148], [70, 49, 118], [81, 52, 90], [119, 78, 133], [148, 98, 169], [115, 78, 139], [117, 77, 137], [52, 39, 76], [85, 56, 125]], chip: "#9a6cc8" },
    { ar: "تركوازي", en: "Turquoise", rgb: [[18, 123, 124], [30, 154, 154], [13, 127, 124], [12, 105, 88], [25, 134, 116], [32, 158, 140], [19, 136, 124], [17, 141, 133], [0, 94, 93], [10, 123, 119]], chip: "#16b6a6" },
    { ar: "أزرق", en: "Blue", rgb: [[40, 105, 138], [44, 123, 153], [8, 94, 124], [0, 2, 41], [5, 16, 59], [22, 41, 96], [12, 44, 88], [10, 68, 117], [20, 61, 102], [12, 74, 112]], chip: "#1c3f9c" },
    { ar: "أرجواني", en: "Purple", rgb: [[92, 80, 141], [95, 87, 148], [53, 55, 109], [74, 39, 101], [79, 44, 103], [76, 47, 112], [62, 42, 98], [52, 47, 102], [72, 53, 115], [63, 51, 111]], chip: "#7a2aa8" },
    { ar: "برتقالي", en: "Orange", rgb: [[143, 117, 29], [161, 124, 40], [119, 90, 22], [147, 111, 36], [167, 125, 48], [168, 125, 50], [145, 103, 30], [139, 93, 26], [122, 100, 16], [127, 89, 22]], chip: "#d48a16" },
    { ar: "بني", en: "Brown", rgb: [[93, 72, 30], [103, 79, 37], [77, 55, 19], [74, 47, 19], [84, 56, 26], [87, 59, 28], [74, 47, 18], [70, 44, 14], [76, 55, 16], [78, 53, 18]], chip: "#6b3d14" },
    { ar: "أحمر", en: "Red", rgb: [[141, 49, 38], [166, 65, 52], [126, 38, 25], [140, 51, 39], [172, 71, 59], [181, 75, 63], [155, 54, 42], [148, 48, 36], [111, 30, 22], [134, 41, 30]], chip: "#cc2f22" },
    { ar: "الأصلي", en: "Original", rgb: [[24, 76, 101], [26, 91, 115], [35, 116, 144], [0, 5, 48], [14, 20, 67], [18, 37, 92], [10, 41, 85], [3, 63, 106], [20, 56, 94], [17, 75, 112]] },
    { ar: "أزرق ساطع", en: "Bright Blue", rgb: [[0, 118, 240], [0, 190, 255], [0, 140, 248], [6, 14, 130], [2, 50, 190], [0, 74, 214], [0, 92, 232], [0, 100, 240], [2, 66, 190], [0, 130, 250]], chip: "#0a7cff" },
  ];
  const ORIGINAL = 12;
  const canvas = document.querySelector("#wave");
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "low-power" });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let choice = ORIGINAL;
  let current = colors[ORIGINAL].rgb.map((c) => c.slice());
  let last = 0, introAt = 0, fresh = true;
  let sea = 14; // ساعة الموجة بالثواني
  const READY = { ribbon: 1, glow: 1, open: 1, soft: 0, stars: 1 };
  let stage = { ...READY };
  const ramp = (t, a, b) => { const v = Math.min(1, Math.max(0, (t - a) / (b - a))); return v * v * (3 - 2 * v); };
  const line = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // التوقيت بالثواني، مأخوذ من تشغيل الجهاز نفسه
  const introState = (t) => ({
    ribbon: line(t, -0.1, 1.7), glow: line(t, 1.2, 5), open: ramp(t, 5.9, 6.7),
    soft: ramp(t, 5.9, 6.2) * (1 - ramp(t, 11, 11.35)), stars: ramp(t, 11.2, 12.6),
  });
  // أفتح شيء الساعة 10 الصبح، وأغمق شيء 2 بالليل، مثل الجهاز
  const daylight = () => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return 1.12 - 0.2 * Math.abs(((h - 2 + 36) % 24) - 12) / 12;
  };
  const api = {
    colors, ORIGINAL,
    // ظلام، ثم الشريط، ثم تنوّر الخلفية من فوق، ثم التحذير، ثم القائمة
    intro() { if (!still) { introAt = performance.now(); sea = 0; stage = { ribbon: 0, glow: 0, open: 0, soft: 0, stars: 0 }; } },
    settle() { introAt = 0; },
    set(i) { choice = colors[i] ? i : ORIGINAL; if (still && gl) requestAnimationFrame(draw); },
  };
  if (!gl) return api;

  // مسار الشريط: معادلة محسوبة من التسجيل. الموجة تمشي يمين وتكمل دورتها كل 21 ثانية
  const path = `
    precision highp float;
    uniform float t; uniform vec2 size; uniform float ribbon; uniform float soft;
    float swell(float x){
      float grow=mix(.5,1.,smoothstep(1.,11.,t));
      return .476+grow*(.066*sin(4.2*x-.283*t-2.392)+.037*sin(3.4*x-.105*t+1.101))+.035*smoothstep(50.,90.,t)*sin(1.36*x-.029*t-1.017)
        +.21*clamp(1.-t/7.2,0.,1.)*x*x*x; // وقت الإقلاع طرفه اليمين نازل
    }
    // الجوال الواقف يشوف جزء من الموجة بدل ما تنضغط كلها
    float view(float x){ return .5+(x-.5)*clamp(size.x/size.y/1.25,.55,1.); }
    // عرض القماش: يضيق وين ما ينطوي ويوسع عند الأطراف
    float wide(float x){
      float pinch=.5+.22*sin(t*.083+.6);
      return .043+.06*smoothstep(.05,.62,abs(x-pinch))+.012*sin(x*4.-t*.2);
    }`;
  const programs = {
    light: [`attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`, `
      precision highp float;
      uniform vec2 size; uniform float light; uniform float glow; uniform float open;
      uniform vec2 spot[10]; uniform vec3 tone[10];
      float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){
        vec2 p=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
        vec3 c=vec3(0.); float sum=0.;
        for(int i=0;i<10;i++){ vec2 d=(p-spot[i])*vec2(1.,.9); float w=exp(-dot(d,d)*24.)+1e-5; c+=tone[i]*w; sum+=w; }
        c/=sum;
        c*=light*glow*mix(.5+.45*smoothstep(.95,0.,p.y+abs(p.x-.42)*.3),1.,open);
        gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)/200.,1.);
      }`],
    // القماش: كل ما كان مايل على العين زاد سطوعه، وهذا اللي يطلع الطيات
    cloth: [path + `
      attribute vec3 a; varying float power; varying float across; varying float along;
      float fold(float x,float v,float s){
        float q=(v-.5)*2.;
        float ruffle=sin(q*2.3+x*4.2-t*.21+s*2.1)*.6+sin(q*3.9-x*5.6-t*.16+s*4.)*.24+sin(q*8.+x*8.-t*.27+s)*.03;
        return mix(q*(.5-.12*s)+ruffle*.78,q*1.3,soft);
      }
      void main(){
        float x=view(a.x), v=a.y, s=a.z, w=wide(x)*(1.-.18*s);
        float y=swell(x)+w*fold(x,v,s)+(s-1.)*.012*sin(x*3.+t*.12+s*2.);
        float slope=abs(fold(x,v+.012,s)-fold(x,v-.012,s))/.024;
        float shine=.3+1.05*pow(.5+.5*sin(x*4.6-t*.3+s*2.3+v*2.2+1.),3.);
        float born=smoothstep(0.,.5,ribbon*1.5-.55*(.5+.5*sin(x*8.+s*2.4+v*3.))-.45*s/2.);
        power=min(1.55/(slope+.5),2.3)*shine*born;
        across=v; along=x;
        gl_Position=vec4(a.x*2.-1.,1.-y*2.,0.,1.);
      }`, `
      precision highp float;
      uniform vec3 left; uniform vec3 right; uniform float soft; uniform float open; uniform float dawn;
      varying float power; varying float across; varying float along;
      void main(){
        float d=(across-.5)*2.;
        float body=mix(smoothstep(0.,.05,across)*smoothstep(1.,.95,across),exp(-d*d*5.)*2.4,soft);
        vec3 c=mix(vec3(.5),mix(left,right,smoothstep(.05,.75,along)),dawn);
        float k=power*body*.19;
        gl_FragColor=vec4(mix(c,vec3(1.),clamp(k*1.5-.2,0.,.75))*k,1.);
      }`],
    // الجزيئات: نقاط صغيرة حادة قريبة من الشريط، وقليل منها كبير وضبابي
    stars: [path + `
      attribute vec4 a; varying float fade; varying float big; uniform float stars;
      void main(){
        float x=fract(a.x+t*(.006+.012*a.w)), spread=a.y*2.-1.;
        float y=a.z<.72?swell(view(x))+spread*abs(spread)*.17-.01+.012*sin(t*.4+a.w*40.):fract(a.y+t*.004*(a.w-.5));
        float ends=.35+.65*smoothstep(.1,.5,abs(x-.48));
        big=step(.955,a.w);
        float twinkle=pow(.5+.5*sin(t*(.7+a.w*2.2)+a.y*60.),2.);
        fade=stars*(.3+.9*twinkle)*ends*smoothstep(0.,.03,x)*smoothstep(1.,.97,x)*mix(1.,.28,big);
        gl_Position=vec4(x*2.-1.,1.-y*2.,0.,1.);
        gl_PointSize=mix(2.+2.6*a.w*a.w,8.+6.*a.y,big)*max(size.y/1080.,.7);
      }`, `
      precision highp float; varying float fade; varying float big;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vec3(.82,.93,1.)*fade*smoothstep(1.,mix(.25,.5,big),d),1.);
      }`],
  };
  const built = {};
  for (const name in programs) {
    const program = gl.createProgram();
    programs[name].forEach((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(name, gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    });
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return api;
    const found = {};
    built[name] = { program, at: (key) => (found[key] ??= gl.getUniformLocation(program, key)) };
  }

  const buffer = (data, kind = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, data, gl.STATIC_DRAW);
    return b;
  };
  const screen = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
  // ثلاث طبقات قماش فوق بعض
  const COLS = 160, ROWS = 72, points = [], order = [];
  for (let s = 0; s < 3; s++) for (let i = 0; i <= COLS; i++) for (let j = 0; j <= ROWS; j++) points.push(i / COLS, j / ROWS, s);
  for (let s = 0; s < 3; s++) for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
    const k = s * (COLS + 1) * (ROWS + 1) + i * (ROWS + 1) + j, n = k + ROWS + 1;
    order.push(k, n, k + 1, k + 1, n, n + 1);
  }
  const cloth = buffer(new Float32Array(points));
  const clothOrder = buffer(new Uint16Array(order), gl.ELEMENT_ARRAY_BUFFER);
  const STARS = 560;
  const stars = buffer(Float32Array.from({ length: STARS * 4 }, Math.random));
  gl.enableVertexAttribArray(0);

  // الأيقونات تاخذ لونها من الخلفية مثل الجهاز
  const css = (c) => `rgb(${c.map((v) => Math.round(Math.min(255, v))).join()})`;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const WHITE = [255, 255, 255];
  let painted = -1000;
  function paint(now) {
    if (now - painted < 250) return;
    painted = now;
    const base = current[2].map((v) => Math.min(255, v * 1.38));
    const style = document.documentElement.style;
    style.setProperty("--tint", css(mix(base, WHITE, 0.24)));
    style.setProperty("--lit", css(mix(base, WHITE, 0.55)));
    style.setProperty("--sheet", css(mix(mix(current[7], current[5], 0.5).map((v) => v * 1.25), WHITE, 0.24)));
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const scale = Math.min(ratio, 1920 / Math.max(innerWidth, innerHeight));
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (still) requestAnimationFrame(draw);
  }
  function use(name) {
    const { program, at } = built[name];
    gl.useProgram(program);
    gl.uniform2f(at("size"), canvas.width, canvas.height);
    gl.uniform1f(at("t"), sea);
    for (const key in stage) gl.uniform1f(at(key), stage[key]);
    return at;
  }
  function draw(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    sea += dt;
    if (introAt) { sea = (performance.now() - introAt) / 1000; stage = introState(sea); }
    else for (const name in READY) stage[name] += (READY[name] - stage[name]) * (1 - Math.exp(-dt * 3.2));
    const step = still || fresh ? 1 : 1 - Math.exp(-dt * 7);
    fresh = false;
    current = current.map((c, j) => mix(c, colors[choice].rgb[j], step));
    paint(now);
    const tones = new Float32Array(current.flat().map((v) => v / 255));

    let at = use("light");
    gl.disable(gl.BLEND);
    gl.uniform1f(at("light"), daylight());
    gl.uniform2fv(at("spot"), SPOTS);
    gl.uniform3fv(at("tone"), tones);
    gl.bindBuffer(gl.ARRAY_BUFFER, screen);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    at = use("cloth");
    const cool = choice === ORIGINAL || choice === 7;
    const near = (c, k) => mix(c.map((v) => Math.min(255, v * 1.7 + 26)), WHITE, k).map((v) => v / 255);
    gl.uniform3fv(at("left"), cool ? [.66, .63, .88] : near(current[9], .25));
    gl.uniform3fv(at("right"), cool ? [.6, .9, .97] : near(current[2], .3));
    gl.uniform1f(at("dawn"), stage.glow);
    gl.bindBuffer(gl.ARRAY_BUFFER, cloth);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, clothOrder);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);

    if (stage.stars > 0.01) {
      use("stars");
      gl.bindBuffer(gl.ARRAY_BUFFER, stars);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, STARS);
    }
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
  return api;
})();
