// 復古印刷畫風的繪圖（window.Art）：所有圖都是程式寫出來的 SVG，沒有圖檔。
// 規則：只用 C 裡的顏色、陰影用網點不用漸層、邊緣稍微歪一點。
// 不會變的部分做成 <img>（瀏覽器只算一次，邊緣的濾鏡才不會每一格重跑），會變的臉用一般的 SVG 疊在上面。
(function () {
  const C = {
    paper: '#fff6e2', cream: '#f3e3c3', sand: '#ecd3a4', yellow: '#f2b632', red: '#e8462f', teal: '#2f8f83', sea: '#1f4e5f', ink: '#17323d', night: '#0f2530', wood: '#c9713f',
    skin: ['#f0a868', '#fbe0b5', '#c9713f', '#e98b5b', '#8a4a35'],
    hair: ['#17323d', '#e8462f', '#1f4e5f', '#8a3b2a', '#f2b632'],
    cloth: ['#e8462f', '#1f4e5f', '#f2b632', '#2f8f83', '#17323d'],
  };
  const Art = window.Art = { C };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];

  const path = (d, f, more) => `<path d="${d}" fill="${f}" ${more || ''}/>`;
  const oval = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || C.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const clip = (id, shape, inner) => `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inner}</g>`;
  const dots = (id, color, gap, r) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${color}"/></pattern>`;
  // 網點與「邊緣歪一點」的濾鏡。濾鏡範圍用畫布大小，不然會被切掉
  const defs = (x, y, w, h) => `<defs>${dots('dk', C.ink, 7, 2.3)}${dots('dr', C.red, 8, 2)}
    <filter id="rough" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs>`;
  // 畫布 [x, y, 寬, 高] 裡的內容 → 可以放進 src 或 url() 的網址
  function uri([x, y, w, h], inner, stretch) {
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"${stretch ? ' preserveAspectRatio="none"' : ''}>${defs(x, y, w, h)}<g filter="url(#rough)">${inner}</g></svg>`)
      .replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  }
  const box = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}"/>`;
  const text = (x, y, size, str, f, more) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" fill="${f || C.ink}" text-anchor="middle" font-family="Noto Sans TC,Microsoft JhengHei,PingFang TC,sans-serif" ${more || ''}>${str}</text>`;
  const move = (x, y, k, inner, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${k})">${inner}</g>`;
  let clipNo = 0;
  // 形狀 d 塗上 f，右邊從 x 開始加網點陰影
  const shaded = (d, f, x, dot) => { const id = 'c' + (++clipNo); return path(d, f) + clip(id, path(d), `<rect x="${x}" y="-1200" width="2400" height="2400" fill="url(#${dot || 'dk'})"/>`); };
  const rrect = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
  const U = .125;   // 1 單位幾 vmin
  // 把一張圖放到離錨點（父元素的左上角）的正確位置
  const put = (b, inner, cls) => `<img class="${cls || ''}" style="left:${b[0] * U}vmin;top:${b[1] * U}vmin;width:${b[2] * U}vmin;height:${b[3] * U}vmin" src="${uri(b, inner)}" alt="" draggable="false">`;
  // 整個背景：以錨點為中心，直式與寬螢幕都蓋得滿
  const back = inner => put([-1000, -1000, 2000, 2000], inner, 'back');
  const rayFan = (f, n = 24, R = 1500) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; return path(`M0 0 L${R * Math.cos(a)} ${R * Math.sin(a)} L${R * Math.cos(b)} ${R * Math.sin(b)}Z`, f); }).join('');
  // 一排房子。list 是 [寬, 高]，從 x 開始接著排，底在 y
  function skyline(x, y, list, f, win) {
    let o = '';
    for (const [w, h] of list) {
      o += box(x, y - h, w + 1, h + 4, f);
      if (win) for (let i = x + 12; i < x + w - 14; i += 22) for (let j = y - h + 16; j < y - 14; j += 28) if (Math.random() < .55) o += box(i, j, 9, 13, win);
      x += w;
    }
    return o;
  }
  Object.assign(Art, { rnd, path, oval, line, box, text, move, shaded, rrect, put, back, rayFan, skyline, clip });
  const img = (cls, src) => `<img class="${cls}" src="${src}" alt="" draggable="false">`;

  /* ---------- 手：指尖在 (22, 0)，袖子一路往上 ---------- */
  Art.hand = function () {
    const sleeve = 'M-52 -262 L-62 -1030 L58 -1030 L32 -262 Z', palm = 'M-96 -196 C-100 -250 -60 -262 -20 -262 C36 -262 58 -238 52 -190 L42 -100 C20 -84 -60 -84 -88 -112 Z';
    const index = 'M4 -150 L4 -20 C4 4 40 4 40 -20 L44 -150 Z', thumb = 'M40 -206 C74 -200 92 -170 92 -140 C92 -112 62 -112 60 -136 C58 -156 46 -160 36 -166 Z';
    let s = path(sleeve, C.sea) + clip('a', path(sleeve), path('M8 -1030 H80 L40 -250 H10Z', 'url(#dk)'));
    for (let y = -340; y > -1000; y -= 90) s += line(`M-60 ${y} Q0 ${y + 16} 56 ${y}`, 9, C.yellow);
    // 外框先畫在後面，白手在白底上也看得到
    s += [thumb, palm, index].map(d => line(d, 11)).join('') + [[-80, -112, 15, 28], [-50, -100, 17, 33], [-15, -94, 18, 36]].map(([x, y, a, b]) => oval(x, y, a + 5.5, b + 5.5, C.ink)).join('');
    s += path(thumb, C.paper) + path(palm, C.paper) + path(index, C.paper);
    s += clip('b', path(palm) + path(index), path('M26 -270 H80 L60 10 H28 Z', 'url(#dr)'));
    [[-80, -112, 15, 28], [-50, -100, 17, 33], [-15, -94, 18, 36]].forEach(k => { s += oval(...k, C.paper); });
    s += line('M-64 -112 q4 18 -2 34', 3.5) + line('M-32 -106 q4 18 -2 34', 3.5) + line('M3 -118 q3 26 0 46', 3.5);
    [-60, -30, 0].forEach((k, i) => { s += line(`M${k} -222 q4 18 2 ${34 + i * 4}`, 4); });
    s += `<rect x="-74" y="-284" width="128" height="34" rx="15" fill="${C.red}"/>`;
    return put([-132, -1010, 210, 1016], `<g transform="translate(-22 0)">${s}</g>`);
  };
  // 貓掌：掌心朝下，肉球在接觸點上方
  Art.paw = function () {
    const leg = 'M-46 -90 C-52 -300 -60 -700 -60 -1030 H60 C60 -700 52 -300 46 -90Z', foot = 'M-72 -66 C-78 -126 -44 -140 0 -140 C44 -140 78 -126 72 -66 C70 -10 40 4 0 4 C-40 4 -70 -10 -72 -66Z';
    const id = 'c' + (++clipNo);
    let o = path(leg, '#f0a868') + clip(id, path(leg), Array.from({ length: 9 }, (_, i) => path(`M-70 ${-230 - i * 90} Q0 ${-200 - i * 90} 70 ${-230 - i * 90} V${-196 - i * 90} Q0 ${-166 - i * 90} -70 ${-196 - i * 90}Z`, C.wood)).join('') + `<rect x="18" y="-1030" width="80" height="960" fill="url(#dk)"/>`);
    o += shaded(foot, '#f0a868', 34) + oval(0, -44, 25, 19, C.red) + oval(-42, -64, 11, 14, C.red) + oval(-16, -86, 11, 14, C.red) + oval(16, -86, 11, 14, C.red) + oval(42, -64, 11, 14, C.red);
    o += line('M-26 -2 q-2 -10 2 -18 M26 -2 q2 -10 -2 -18', 4);
    return put([-90, -1010, 180, 1020], o);
  };
  // 筷子：兩根斜的，尖端在接觸點，手從上面握著
  Art.chopsticks = function () {
    let o = path('M-70 -1030 L-40 -330 H70 L90 -1030Z', C.paper) + path('M40 -1030 H92 L70 -330 H44Z', 'url(#dk)') + box(-52, -352, 132, 34, C.yellow, 12);
    o += path('M-3 2 L24 -330 L38 -330 L5 2Z', C.red) + path('M9 2 L62 -330 L76 -330 L17 2Z', C.red) + path('M-3 2 L4 -80 L13 -80 L5 2Z M9 2 L22 -80 L31 -80 L17 2Z', C.ink);
    o += path('M-46 -320 C-60 -250 -40 -200 4 -196 C60 -190 88 -220 84 -270 L78 -330 H-44Z', C.paper) + line('M-20 -240 q30 14 62 4 M-16 -214 q26 12 54 6', 4);
    return put([-110, -1010, 220, 1020], o);
  };

  // 夾娃娃機的爪子：接觸點在三根爪子中間，爪尖比接觸點低一點，會包住按鈕
  Art.claw = function () {
    const prong = s => shaded(`M${s * 16} -120 L${s * 74} -72 L${s * 84} 6 L${s * 58} 44 L${s * 62} 6 L${s * 56} -58 L${s * 6} -98Z`, C.paper, s > 0 ? 62 : -66);
    let o = line('M0 -1030 V-190', 13, C.ink);
    for (let y = -1000; y < -210; y += 34) o += line(`M-6 ${y} L6 ${y + 14}`, 4, C.sand);
    o += prong(-1) + prong(1) + path('M-9 -110 H9 L7 -14 L0 -2 L-7 -14Z', C.sand);
    o += shaded('M-44 -196 H44 L52 -112 H-52Z', C.red, 14) + box(-30, -214, 60, 22, C.yellow, 5) + box(-54, -126, 108, 20, C.ink, 8) + oval(-14, -160, 9, 9, C.paper);
    return put([-100, -1010, 200, 1070], o);
  };

  /* ---------- 圓頂按鈕（眼睛由引擎的 .eye 畫，pic 是結算用的完整小圖） ---------- */
  const DOME = 'M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z';
  const dome = color => path(DOME, color) + clip('d', path(DOME), path('M20 -140 C90 -120 110 -60 104 30 L30 30 C80 -30 70 -100 20 -140Z', 'url(#dk)') + path('M-70 -92 C-56 -114 -34 -122 -18 -122 L-30 -108 C-48 -104 -58 -92 -64 -80Z', C.paper));
  const plate = oval(0, 12, 132, 30, C.ink) + oval(0, 3, 126, 26, C.yellow);
  Art.dome = () => ({ box: [-114, -84, 228, 172], svg: `<g transform="translate(0 57)">${dome(C.red)}</g>` });
  Art.titleButton = () => put([-150, -90, 300, 200], `<g transform="translate(0 57)">${plate}${dome(C.red)}</g>`);
  // 選關與結尾的小圖：同一顆按鈕，眼睛張開或閉上
  Art.thumb = function (scene, closed) {
    const b = scene.buttonArt(Art), [x, y, r] = scene.eye, m = 12, q = b.thumb || b.box, n = Math.max(q[2], q[3]) + m * 2;
    const at = [q[0] + q[2] / 2 - n / 2, q[1] + q[3] / 2 - n / 2, n, n];
    const eye = closed ? line(`M${x - r} ${y} Q${x} ${y + r * .7} ${x + r} ${y}`, 6)
      : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r * .48}" fill="${C.ink}"/>`;
    return img('thumb', uri(at, b.svg + eye));
  };
  /* ---------- 報紙：把一則全球頭條排成一張圖，回傳 SVG 網址（800×1060） ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 中文斷行：每行最多 n 個字，標點不放行首
  Art.wrap = function (str, n) {
    const out = [''];
    for (const ch of str) { if ([...out[out.length - 1]].length >= n && !/[，。！？、：；」』）]/.test(ch)) out.push(''); out[out.length - 1] += ch; }
    return out;
  };
  // 標題：在最靠近中間的標點後面斷成兩行；沒有標點才照字數斷。數字與空白算半個字寬
  const wide = s => [...s].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .56 : 1), 0);
  const headLines = s => {
    const cut = [...s].map((c, i) => /[，：。]/.test(c) ? i + 1 : 0).filter(i => i && i < s.length).sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0];
    return cut ? [s.slice(0, cut), s.slice(cut)] : Art.wrap(s, 11).slice(0, 3);
  };
  const ADS = [['徵按鈕員', '手要長，意者內洽'], ['售二手椅', '排隊用，坐過一次，有點搖'], ['尋人啟事', '剛剛縮回去那隻手，請回電'], ['代客排隊', '一小時兩百，上廁所不算'], ['讓售圍巾', '等的時候織的，八公尺']];
  Art.NEWS = [0, 0, 800, 1060];
  // o：{ no 第幾號, date, head 頭條, scene, items [[秒數, 文字]], score 右下角的大字, note 大字的說明, next 明日預告 }
  Art.newspaper = function (o) {
    const left = (x, y, k, t, f) => text(x, y, k, esc(t), f).replace('text-anchor="middle"', 'text-anchor="start"');
    const lines = headLines(o.head), size = Math.min(62, 706 / Math.max(...lines.map(wide)) | 0), hy = 276, py = hy + lines.length * (size + 12) - 26, ph = 720 - py;
    const b = o.scene.buttonArt(Art), q = b.thumb || b.box, [ex, ey, er] = o.scene.eye, k = Math.min(ph * .62 / q[3], 420 / q[2]);
    const bg = [C.yellow, C.teal, C.sand, C.sea][o.no % 4], ray = [C.sand, C.sea, C.cream, C.teal][o.no % 4];
    const heads = Array.from({ length: 11 }, (_, i) => move(70 + i * 66, 716 - (i % 2) * 14, .74, path('M-66 90 C-68 6 -40 -8 0 -8 C40 -8 68 6 66 90Z', C.ink) + oval(0, -46, 38, 44, C.ink) + oval(-13, -58, 10, 10, C.paper) + oval(15, -58, 10, 10, C.paper) + oval(-13 + (5 - i) * .8, -62, 4.6, 4.6, C.ink) + oval(15 + (5 - i) * .8, -62, 4.6, 4.6, C.ink))).join('');
    const photo = clip('pic', `<rect x="40" y="${py}" width="720" height="${ph}"/>`, box(40, py, 720, ph, bg) + move(400, py + ph * .45, 1, rayFan(ray, 20, 900)) + `<rect x="40" y="${py}" width="720" height="${ph}" fill="url(#dk)" opacity=".16"/>`
      + move(400 - (q[0] + q[2] / 2) * k, py + ph * .4 - (q[1] + q[3] / 2) * k, k, b.svg + oval(ex, ey, er + 3, er + 3, C.ink) + oval(ex, ey, er, er, '#fff') + oval(ex, ey + er * .32, er * .5, er * .5, C.ink)) + heads);
    const items = o.items.slice(0, 4).map(([t, s], i) => left(58, 838 + i * 42, 21, t.toFixed(1) + ' 秒', C.red) + left(158, 838 + i * 42, 23, Art.wrap(s, 14)[0])).join('');
    const ad = ADS[o.no % ADS.length], few = o.items.length < 3 ? `<rect x="44" y="908" width="432" height="82" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="9 6"/>` + left(62, 958, 26, ad[0], C.red) + left(196, 957, 21, ad[1]) : '';
    return uri(Art.NEWS, box(0, 0, 800, 1060, C.paper) + box(0, 0, 800, 14, C.red)
      + text(400, 124, 104, '全球日報', C.ink, 'letter-spacing="26"') + line('M40 152 H760', 7) + line('M40 164 H760', 2.5)
      + left(44, 194, 21, o.date) + text(400, 194, 21, '全世界都在等一顆奇怪的按鈕', C.red) + left(676, 194, 21, `第 ${o.no} 號`) + line('M40 208 H760', 2.5)
      + lines.map((s, i) => text(400, hy + i * (size + 12), size, esc(s))).join('') + photo + `<rect x="40" y="${py}" width="720" height="${ph}" fill="none" stroke="${C.ink}" stroke-width="5"/>`
      + left(44, 758, 19, `現場照片：${o.scene.live.place}`, '#6b5a33') + box(40, 782, 440, 6, C.ink) + items + few
      + box(518, 790, 250, 208, C.ink) + shaded('M510 782 H760 V990 H510Z', C.yellow, 742) + text(627, 874, [...o.score].length > 4 ? 48 : 68, esc(o.score), C.ink) + text(626, 912, 20, esc(o.note), C.ink) + line('M530 930 H722', 2.5) + text(626, 964, 16.5, esc(o.next), C.red)
      + box(0, 1014, 800, 46, C.ink) + text(400, 1045, 20, '你剛剛按的，我們都有寫', C.paper, 'letter-spacing="4"'));
  };
  Art.pressed = () => img('art-pic', uri([-150, -150, 300, 200], plate + `<g transform="translate(0 6) scale(1.04 .82)">${dome(C.red)}${line('M-26 -62 Q4 -46 34 -62', 7)}</g>`));

  /* ---------- 第一關的房間 ---------- */
  Art.rays = function () {
    let s = `<circle r="1000" fill="${C.cream}"/>`;
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, b = a + Math.PI / 24;
      s += path(`M0 0 L${1000 * Math.cos(a)} ${1000 * Math.sin(a)} L${1000 * Math.cos(b)} ${1000 * Math.sin(b)}Z`, C.sand);
    }
    return img('art-rays', uri([-1000, -1000, 2000, 2000], s));
  };
  Art.sun = () => img('art-sun', uri([-240, -240, 480, 480], `<circle r="235" fill="${C.yellow}"/><circle r="235" fill="url(#dr)" opacity=".5"/>`));
  Art.drape = side => img('art-drape ' + side, uri([-4, 0, 264, 650], path('M-40 -40 H250 C240 150 190 300 60 420 C74 500 60 560 70 670 H-40Z', C.red)
    + line('M60 -10 C70 170 50 300 20 400 M130 -10 C130 150 90 290 44 400 M200 -10 C190 140 140 270 58 400 M30 440 C34 520 26 580 30 660', 5, '#8f3a35')
    + path('M160 -20 H252 C240 150 190 300 60 420 C120 300 170 150 160 -20Z', 'url(#dk)') + path('M-12 392 L82 424 L78 446 L-12 418Z', C.yellow), true));
  Art.stand = () => img('art-stand', uri([-170, -40, 340, 560], path('M-112 20 H112 L150 540 H-150Z', '#f7ecd4') + path('M42 20 H112 L150 540 H66Z', 'url(#dk)')
    + path('M-158 0 H158 V34 H-158Z', C.ink) + path('M-158 0 H158 V8 H-158Z', C.paper) + plate));

  /* ---------- 群眾：身體與頭是 img，臉是 SVG，用 data-mood 換表情 ---------- */
  Art.PERSON = [-74, -152, 148, 222];
  // look：眼睛看的方向（弧度）
  Art.person = function (look, o) {
    o = o || {};
    const skin = o.skin || pick(C.skin), cloth = o.cloth || pick(C.cloth), hw = rnd(33, 42), hh = rnd(38, 48), v = o.style === undefined ? Math.random() * 8 | 0 : o.style, top = -hh * 2 - 16;
    const hair = o.hair || pick(C.hair.filter(h => h !== skin && h !== cloth));
    let b = path('M-66 74 C-68 6 -40 -8 0 -8 C40 -8 68 6 66 74Z', cloth);
    if (o.badge) b += path('M-16 -10 L0 22 L16 -10Z', C.paper) + path('M-5 0 H5 L8 40 L0 50 L-8 40Z', C.red) + text(38, 46, 26, o.badge, C.yellow);
    else if (o.coat) b += path('M-16 -10 L0 30 L16 -10Z', o.coat) + line('M-20 -8 L-4 34 V74 M20 -8 L4 34', 4) + line('M-46 20 V74 M46 20 V74', 3.5) + box(16, 40, 20, 14, C.red);
    else if (Math.random() < .35) b += [14, 34, 54].map(k => line(`M-62 ${k} Q0 ${k - 10} 62 ${k}`, 6, C.paper)).join('');
    else if (Math.random() < .5) b += path('M-16 -10 L0 14 L16 -10Z', C.paper);
    b += path('M-13 -26 H13 V-6 Q0 8 -13 -6Z', skin);
    let a = '';
    const long = v === 1 || v === 5;
    if (long) a += path(`M${-hw - 10} -46 C${-hw - 16} ${-hh - 86} ${hw + 16} ${-hh - 86} ${hw + 10} -46 L${hw + 8} -8 Q0 6 ${-hw - 8} -8Z`, hair);
    if (v === 2) a += oval(0, -hh * 2 - 34, 18, 17, hair);
    a += oval(-hw, -hh - 14, 8, 10, skin) + oval(hw, -hh - 14, 8, 10, skin);
    a += path(`M${-hw} ${-hh - 22} C${-hw} ${-hh * 2 - 24} ${hw} ${-hh * 2 - 24} ${hw} ${-hh - 22} C${hw} -14 20 -8 0 -8 C-20 -8 ${-hw} -14 ${-hw} ${-hh - 22}Z`, skin);
    a += path(`M${hw * .55} ${-hh * 2 - 4} C${hw} ${-hh * 1.7} ${hw} -14 ${hw * .2} -9 C${hw * .8} ${-hh} ${hw * .8} ${-hh * 1.6} ${hw * .55} ${-hh * 2 - 4}Z`, 'url(#dk)', 'opacity=".5"');
    if (v === 0 || v === 2) a += path(`M${-hw - 3} ${-hh - 26} C${-hw - 4} ${top - 8} ${hw + 4} ${top - 8} ${hw + 3} ${-hh - 26} C${hw - 12} ${-hh - 46} ${-hw + 20} ${-hh - 40} ${-hw - 3} ${-hh - 26}Z`, hair);
    if (long) a += path(`M${-hw - 4} ${-hh - 20} C${-hw} ${top - 10} ${hw} ${top - 10} ${hw + 4} ${-hh - 20} C${hw - 8} ${-hh - 48} 6 ${-hh - 52} -4 ${-hh - 50} C-18 ${-hh - 40} ${-hw + 4} ${-hh - 36} ${-hw - 4} ${-hh - 20}Z`, hair);
    if (v === 3) [[-30, -4], [-16, -18], [4, -22], [22, -15], [33, 0]].forEach(k => { a += oval(k[0], top + 16 + k[1], 15, 15, hair); });
    if (v === 4) a += path(`M${-hw - 5} ${-hh - 30} C${-hw} ${top - 20} ${hw} ${top - 20} ${hw + 5} ${-hh - 30}Z`, cloth) + `<rect x="${-hw - 9}" y="${-hh - 40}" width="${hw * 2 + 18}" height="15" rx="7" fill="${C.paper}"/>` + oval(0, top - 10, 9, 9, C.paper);
    if (v === 6) a += path(`M${-hw - 2} ${-hh - 28} C${-hw - 6} ${top - 4} -10 ${top - 16} 8 ${top - 8} C${hw + 10} ${top - 6} ${hw + 6} ${-hh - 40} ${hw + 2} ${-hh - 28} L${hw - 8} ${-hh - 46} L10 ${-hh - 40} L-6 ${-hh - 50} L-20 ${-hh - 40}Z`, hair);
    if (o.antenna) a += line(`M-14 ${top + 8} L-24 ${top - 18} M14 ${top + 8} L24 ${top - 18}`, 4) + oval(-24, top - 20, 7, 7, C.yellow) + oval(24, top - 20, 7, 7, C.yellow);
    else if (v === 7) a += line(`M-14 ${top + 2} q4 -12 10 -10 M4 ${top} q4 -10 10 -6`, 4, hair);

    // 臉。眼睛：open 平常、happy 笑到瞇起來；lid 是無聊時垂下來的眼皮
    const r = rnd(8.5, 11), y = -hh - 18, dx = Math.cos(look) * 4.2, dy = Math.sin(look) * 4.2, my = y + 32, X = [-15, 15];
    const eyes = X.map(k => `<circle cx="${k}" cy="${y}" r="${r}" fill="#fff"/><circle class="pp" cx="${k + dx}" cy="${y + dy}" r="${r * .48}" fill="${C.ink}"/>
      <path class="lid" d="M${k - r - 1} ${y + 1} A${r + 1} ${r + 1} 0 0 1 ${k + r + 1} ${y + 1}Z" fill="${skin}" stroke="${C.ink}" stroke-width="2.5"/>`).join('');
    const brow = X.map((k, i) => `<g class="brow b${i}">${line(`M${k - 8} ${y - r - 6} Q${k} ${y - r - 11} ${k + 8} ${y - r - 6}`, 4)}</g>`).join('');
    const glasses = Math.random() < .2 ? X.map(k => `<circle cx="${k}" cy="${y}" r="${r + 4}" fill="none" stroke="${C.ink}" stroke-width="3.5"/>`).join('') + line(`M-3 ${y} H3`, 3.5) : '';
    const open = (w, h, tongue) => `<ellipse cx="0" cy="${my}" rx="${w}" ry="${h}" fill="${C.ink}"/>` + (tongue ? `<ellipse cx="0" cy="${my + h * .55}" rx="${w * .55}" ry="${h * .35}" fill="${C.red}"/>` : '');
    const smile = (w, h) => path(`M${-w} ${my - 6} Q0 ${my - 2} ${w} ${my - 6} C${w} ${my + h} ${-w} ${my + h} ${-w} ${my - 6}Z`, C.ink) + path(`M${-w + 3} ${my - 4} Q0 ${my} ${w - 3} ${my - 4} L${w - 5} ${my + 1} Q0 ${my + 5} ${-w + 5} ${my + 1}Z`, C.paper);
    const mouths = {
      idle: pick([line(`M-9 ${my} L9 ${my - 1}`, 4), line(`M-10 ${my} q5 -6 10 0 t10 0`, 4), line(`M-8 ${my + 2} Q0 ${my - 3} 8 ${my + 2}`, 4)]),
      bored: pick([line(`M-11 ${my + 4} Q0 ${my - 7} 11 ${my + 4}`, 4), line(`M-10 ${my} q5 -6 10 0 t10 0`, 4), open(5, 4)]),
      hope: open(rnd(5, 8), rnd(7, 11)),
      ready: smile(rnd(12, 15), rnd(12, 17)),
      sad: path(`M-14 ${my + 9} C-12 ${my - 13} 12 ${my - 13} 14 ${my + 9} Q0 ${my + 2} -14 ${my + 9}Z`, C.ink),
      cheer: smile(rnd(15, 19), rnd(22, 28)),
      angry: `<rect x="-14" y="${my - 7}" width="28" height="14" rx="4" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>` + line(`M-13 ${my} H13 M-5 ${my - 6} V${my + 6} M5 ${my - 6} V${my + 6}`, 2.5),
    };
    const tears = X.map(k => path(`M${k - 5} ${y + r - 1} V${y + r + 20} a5 5 0 0 0 10 0 V${y + r - 1}Z`, '#bfe3dc')).join('');
    const vb = Art.PERSON, tilt = o.tilt === undefined ? rnd(-6, 6) : o.tilt;
    const face = `<svg class="art-face" viewBox="${vb.join(' ')}"><g transform="rotate(${tilt} 0 -10)"><g class="eyes" style="--d:${rnd(0, 6).toFixed(2)}s;transform-origin:0 ${y}px">${eyes}</g>`
      + `<g class="happy">${X.map(k => line(`M${k - 9} ${y + 4} Q${k} ${y - 11} ${k + 9} ${y + 4}`, 4.5)).join('')}</g><g class="tears">${tears}</g>${brow}${glasses}${line(`M-1 ${y + 13} q-7 8 2 9`, 3.2)}`
      + Object.keys(mouths).map(m => `<g class="m ${m}">${mouths[m]}</g>`).join('') + '</g></svg>';
    return img('art-body', uri(vb, b + `<g transform="rotate(${tilt} 0 -10)">${a}</g>`)) + face;
  };

  // 火箭控制室：白袍，偶爾混進一個外星人
  Art.mission = look => Math.random() < .16 ? Art.person(look, { skin: C.teal, cloth: C.paper, coat: C.ink, style: 7, antenna: true }) : Art.person(look, { cloth: C.paper, coat: pick([C.sea, C.yellow, C.teal]) });

  // 動物共用：身體 img + 會換表情的臉
  const animal = (body, face, tilt) => img('art-body', uri(Art.PERSON, body)) + `<svg class="art-face" viewBox="${Art.PERSON.join(' ')}"><g transform="rotate(${tilt} 0 -10)">${face}</g></svg>`;
  const mouthSet = m => Object.keys(m).map(k => `<g class="m ${k}">${m[k]}</g>`).join('');

  Art.cat = function (look) {
    const fur = pick(['#f0a868', C.wood, C.paper, C.ink, '#8a4a35', C.yellow]), dark = fur === C.ink, ink = dark ? C.paper : C.ink, tilt = rnd(-7, 7), y = -58;
    let b = path('M-54 74 C-62 10 -36 -14 0 -14 C36 -14 62 10 54 74Z', fur) + path('M20 -10 C50 -2 58 30 54 74 H26 C36 40 34 10 20 -10Z', dark ? '' : 'url(#dk)', 'opacity=".5"');
    let h = path('M-52 -62 L-56 -122 L-18 -98 H18 L56 -122 L52 -62 C54 -24 30 -8 0 -8 C-30 -8 -54 -24 -52 -62Z', fur) + path('M-47 -92 L-49 -109 L-31 -98Z M47 -92 L49 -109 L31 -98Z', C.red);
    if (Math.random() < .5) h += line('M-10 -96 V-82 M0 -98 V-80 M10 -96 V-82', 5, dark ? C.sea : '#8a3b2a');
    const X = [-22, 22], dx = Math.cos(look) * 4, dy = Math.sin(look) * 4, R = 12;
    const eyes = X.map(k => `<circle cx="${k}" cy="${y}" r="${R}" fill="#fff"/><ellipse class="pp" cx="${k + dx}" cy="${y + dy}" rx="4.5" ry="7" fill="${C.ink}"/><path class="lid" d="M${k - R - 1} ${y + 1} A${R + 1} ${R + 1} 0 0 1 ${k + R + 1} ${y + 1}Z" fill="${fur}" stroke="${ink}" stroke-width="2.5"/>`).join('');
    const nose = path('M-6 -42 H6 L0 -35Z', C.red), w = line('M-11 -31 Q-5 -25 0 -33 Q5 -25 11 -31', 3.5, ink), o = (a, c) => `<ellipse cx="0" cy="-24" rx="${a}" ry="${c}" fill="${dark ? C.red : C.ink}"/>`;
    return animal(b + `<g transform="rotate(${tilt} 0 -10)">${h}</g>`, `<g class="eyes" style="--d:${rnd(0, 6).toFixed(2)}s;transform-origin:0 ${y}px">${eyes}</g><g class="happy">${X.map(k => line(`M${k - 10} ${y + 4} Q${k} ${y - 11} ${k + 10} ${y + 4}`, 4.5, ink)).join('')}</g>`
      + `<g class="tears">${X.map(k => path(`M${k - 5} ${y + 11} V${y + 28} a5 5 0 0 0 10 0 V${y + 11}Z`, '#bfe3dc')).join('')}</g>${nose}${line('M-34 -40 L-62 -46 M-34 -32 L-62 -30 M34 -40 L62 -46 M34 -32 L62 -30', 2.5, ink)}`
      + mouthSet({ idle: w, bored: line('M-9 -27 Q0 -35 9 -27', 3.5, ink), hope: o(5, 6), ready: o(9, 9), sad: line('M-11 -23 Q0 -36 11 -23', 4, ink), cheer: o(13, 13), angry: path('M-14 -30 H14 L10 -16 H-10Z', C.red) + path('M-12 -30 L-8 -22 L-4 -30Z M4 -30 L8 -22 L12 -30Z', C.paper) }), tilt);
  };
  Art.pigeon = function (look) {
    const f = pick([C.paper, '#9fb3ad', C.sea, C.teal, '#c9b48a']), flip = Math.cos(look) < 0 ? -1 : 1, dark = f === C.sea || f === C.teal, y = -62;
    let b = path('M-62 40 L-74 66 L-34 52 C-10 72 38 66 46 22 C54 -10 44 -40 40 -62 C38 -92 -2 -94 -4 -62 C-6 -30 -46 -20 -62 40Z', f);
    b += path('M-50 34 C-34 -6 6 -8 22 14 C10 44 -26 52 -50 34Z', dark ? C.ink : C.sea) + path('M-4 -44 C8 -32 30 -32 42 -42 L46 -24 C30 -14 8 -14 -8 -26Z', dark ? C.yellow : C.teal) + path('M30 -70 C52 -30 56 20 30 54 C46 10 40 -30 30 -70Z', 'url(#dk)') + line('M-6 58 V70 M14 60 V70', 5, C.red);
    const beak = (o) => path(`M37 ${y - 4 - o} L62 ${y + 2 - o} L38 ${y + 5}Z`, C.yellow) + (o ? path(`M37 ${y + 4} L56 ${y + 10 + o} L36 ${y + 12}Z`, C.wood) : '');
    const eye = `<circle cx="22" cy="${y - 4}" r="11" fill="#fff"/><circle class="pp" cx="${22 + Math.abs(Math.cos(look)) * 3}" cy="${y - 4 + Math.sin(look) * 4}" r="5" fill="${C.ink}"/><path class="lid" d="M10 ${y - 3} A12 12 0 0 1 34 ${y - 3}Z" fill="${f}" stroke="${C.ink}" stroke-width="2.5"/>`;
    const wing = path('M-10 0 C-60 -30 -70 -80 -66 -118 C-40 -106 -44 -92 -34 -100 C-22 -80 -16 -84 -6 -78 C10 -50 14 -20 -10 0Z', dark ? C.ink : C.sea);
    return `<div class="flip" style="transform:scaleX(${flip})">` + animal(b, `<g class="eyes" style="--d:${rnd(0, 6).toFixed(2)}s;transform-origin:22px ${y - 4}px">${eye}</g><g class="happy">${line(`M12 ${y} Q22 ${y - 14} 32 ${y}`, 4.5, dark ? C.paper : C.ink)}</g>`
      + mouthSet({ idle: beak(0), bored: beak(0), hope: beak(3), ready: beak(7), sad: beak(5), cheer: beak(9) + wing, angry: beak(4) + line(`M8 ${y - 20} L32 ${y - 13}`, 6, dark ? C.paper : C.ink) }), 0) + '</div>';
  };

  /* ---------- 小圖示，畫在 100×100 裡：結算、開戰丟的東西、擺飾 ---------- */
  const star = (n, R, q, f) => path('M' + Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? q : R; return `${(k * Math.cos(a)).toFixed(1)} ${(k * Math.sin(a)).toFixed(1)}`; }).join(' L') + 'Z', f);
  const mini = (closed) => move(0, 22, .4, plate + dome(C.red) + (closed ? line('M-26 -62 Q4 -46 34 -62', 9) : `<circle cx="4" cy="-62" r="34" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="4" cy="-66" r="16" fill="${C.ink}"/>`));
  const ICON = {
    boom: () => star(11, 49, 27, C.red) + star(9, 33, 17, C.yellow) + star(7, 16, 8, C.paper),
    rocket: () => path('M-14 24 L-32 44 L-28 10Z M14 24 L32 44 L28 10Z', C.red) + path('M-10 32 L0 50 L10 32Z', C.yellow) + shaded('M0 -50 C26 -26 26 10 16 32 H-16 C-26 10 -26 -26 0 -50Z', C.paper, 6) + path('M0 -50 C12 -40 18 -30 20 -22 H-20 C-18 -30 -12 -40 0 -50Z', C.red) + oval(0, -4, 9, 9, C.ink) + oval(0, -4, 5, 5, C.yellow),
    bomb: () => oval(-4, 12, 32, 32, C.ink) + path('M8 -28 L24 -14 L16 -6 L0 -20Z', C.ink) + line('M16 -24 Q24 -44 38 -36', 5, C.wood) + move(38, -36, .3, star(8, 40, 16, C.yellow)) + line('M-24 4 Q-22 -8 -10 -12', 6, C.paper),
    paper: () => move(0, 0, 1, path('M-28 -38 H28 V38 H-28Z', C.paper) + line('M-18 -22 H18 M-18 -8 H18 M-18 6 H8', 5) + oval(12, 24, 9, 9, C.red), -8),
    pie: () => path('M-44 8 H44 L32 32 H-32Z', C.wood) + oval(0, 8, 46, 12, C.yellow) + oval(0, -2, 34, 18, C.paper) + oval(0, -20, 8, 8, C.red),
    shoe: () => path('M-40 -28 H-8 C-6 0 40 -2 44 22 H-40Z', C.teal) + box(-42, 22, 88, 10, C.ink, 3) + line('M-4 -10 L8 -18 M6 -2 L18 -10', 4, C.paper),
    fish: () => path('M20 0 L46 -22 V22Z', C.red) + shaded('M-46 0 C-24 -34 14 -26 26 0 C14 26 -24 34 -46 0Z', C.red, 0) + oval(-26, -6, 7, 7, '#fff') + oval(-27, -6, 3.5, 3.5, C.ink),
    can: () => shaded('M-24 -36 H24 V38 H-24Z', C.yellow, 6) + box(-26, -40, 52, 9, C.ink, 3) + box(-26, 34, 52, 9, C.ink, 3) + text(0, 12, 28, '魚'),
    pot: () => line('M-30 -4 Q-54 -6 -46 18', 7, C.red) + path('M26 6 L48 -16 L40 14Z', C.red) + shaded('M-32 -10 C-40 40 40 40 32 -10Z', C.red, 6) + path('M-30 -12 Q0 -34 30 -12Z', C.ink) + oval(0, -28, 6, 6, C.yellow),
    plant: () => path('M0 4 C-46 -4 -34 -40 -30 -46 C-8 -36 0 -16 0 4 C2 -26 18 -44 36 -44 C38 -16 24 2 0 4Z', C.teal) + shaded('M-24 4 H24 L17 44 H-17Z', C.wood, 4),
    firework: () => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = [C.red, C.yellow, C.teal][i % 3]; return line(`M${14 * Math.cos(a)} ${14 * Math.sin(a)} L${36 * Math.cos(a)} ${36 * Math.sin(a)}`, 7, c) + oval(46 * Math.cos(a), 46 * Math.sin(a), 4, 4, c); }).join('') + oval(0, 0, 7, 7, C.red),
    mic: () => shaded('M-10 0 H10 L6 48 H-6Z', C.ink, 2, 'dr') + oval(0, -20, 24, 24, C.red) + line('M-20 -30 H20 M-23 -18 H23 M-19 -6 H19 M-8 -42 V2 M8 -42 V2', 3.5) + box(-20, -2, 40, 10, C.yellow, 4),
    bus: () => shaded('M-48 -30 H40 Q48 -30 48 -20 V26 H-48Z', C.yellow, 20) + [-40, -18, 4].map(x => box(x, -20, 18, 18, C.paper)).join('') + box(28, -20, 14, 34, C.ink) + box(-48, 8, 74, 6, C.red) + [-26, 24].map(x => oval(x, 28, 11, 11, C.ink) + oval(x, 28, 4, 4, C.paper)).join(''),
    taxi: () => path('M-26 -8 L-14 -28 H16 L30 -8Z', C.ink) + path('M-18 -8 L-10 -22 H0 V-8Z M6 -8 V-22 H12 L22 -8Z', C.paper) + shaded('M-48 -8 H40 Q48 -6 48 4 V20 H-48Z', C.red, 16) + box(-10, -38, 20, 9, C.yellow, 2) + [-26, 26].map(x => oval(x, 22, 11, 11, C.ink) + oval(x, 22, 4, 4, C.paper)).join(''),
    dove: () => path('M-44 18 C-20 26 22 30 34 -6 L46 -10 L34 -18 C28 -32 10 -28 10 -14 C0 0 -20 4 -44 18Z', C.paper) + path('M-6 2 C-20 -20 -18 -38 -26 -48 C2 -44 18 -20 12 6Z', C.sea) + path('M34 -17 L47 -11 L34 -8Z', C.yellow) + oval(25, -17, 3, 3, C.ink) + line('M34 4 q10 4 10 14', 3, C.teal),
    drink: () => shaded('M-18 -20 C-22 -10 -22 40 -18 46 H18 C22 40 22 -10 18 -20 L8 -32 H-8Z', C.teal, 4) + box(-9, -46, 18, 14, C.red, 3) + box(-21, -4, 42, 28, C.paper) + `<circle cx="0" cy="10" r="10" fill="#fff" stroke="${C.ink}" stroke-width="3"/>` + oval(0, 10, 4.5, 4.5, C.ink),
    lift: () => box(-40, -46, 80, 92, C.ink, 3) + shaded('M-34 -28 H-1 V46 H-34Z', C.sand, -14) + shaded('M1 -28 H34 V46 H1Z', C.sand, 20) + text(0, -32, 13, '▼ 7F', C.yellow),
    traffic: () => shaded(rrect(-22, -48, 44, 96, 10), C.ink, 60) + oval(0, -29, 13, 13, C.red) + oval(0, 0, 13, 13, C.yellow) + oval(0, 29, 13, 13, C.teal),
    heart: () => shaded('M0 40 C-70 -8 -38 -52 0 -22 C38 -52 70 -8 0 40Z', C.red, 14),
    cheese: () => path('M-46 14 L30 -34 L46 14Z', C.sand) + shaded('M-46 14 H46 V38 H-46Z', C.yellow, 14) + oval(-20, 26, 7, 6, C.wood) + oval(14, 6, 7, 5, C.wood) + oval(20, 28, 5, 5, C.wood),
    jar: () => path('M-26 -26 H26 C36 -10 34 40 26 44 H-26 C-34 40 -36 -10 -26 -26Z', '#cfe3d8') + box(-24, -42, 48, 14, C.red, 3) + line('M-18 -12 Q-24 8 -18 30', 6, C.paper) + line('M2 14 q8 -8 14 0', 3),
    button: () => mini(false), sleep: () => mini(true),
    question: () => text(0, 34, 96, '？', C.red),
    egg: () => shaded('M0 -44 C30 -40 38 0 32 18 C24 46 -24 46 -32 18 C-38 0 -30 -40 0 -44Z', '#8a4a35', 8) + line('M-18 -14 Q-16 -28 -6 -32', 6, C.paper),
    bolt: () => shaded('M10 -48 L-30 8 H-4 L-14 48 L32 -10 H6 L22 -48Z', C.yellow, 6) + line('M-44 -20 l-8 -6 M-46 14 h-9 M44 -22 l8 -6 M46 14 h9', 5, C.red),
    apple: () => shaded('M0 -20 C-18 -34 -46 -24 -44 8 C-42 36 -18 48 0 40 C18 48 42 36 44 8 C46 -24 18 -34 0 -20Z', C.red, 16) + line('M0 -20 C0 -34 4 -42 12 -48', 6, C.wood) + path('M6 -34 C16 -50 34 -48 40 -40 C30 -28 16 -26 6 -34Z', C.teal) + path('M-30 -6 C-28 -14 -20 -18 -14 -16 L-22 -4Z', C.paper),
    scissors: () => path('M-6 6 L30 -46 L38 -40 L6 14Z', C.sand) + path('M6 6 L-30 -46 L-38 -40 L-6 14Z', C.paper) + line('M-4 10 L-20 26 M4 10 L20 26', 7, C.red) + `<circle cx="-26" cy="34" r="12" fill="none" stroke="${C.red}" stroke-width="8"/><circle cx="26" cy="34" r="12" fill="none" stroke="${C.red}" stroke-width="8"/>` + oval(0, 4, 5, 5, C.ink),
    lamp: () => line('M0 46 V8', 7) + oval(0, 46, 26, 6, C.ink) + shaded('M-20 -38 H20 L38 10 H-38Z', C.yellow, 8) + line('M-46 -30 l-6 -6 M46 -30 l6 -6 M-52 -4 h-6 M52 -4 h6', 5, C.red) + line('M20 10 V24', 3) + oval(20, 27, 4, 4, C.red),
    dumbbell: () => box(-40, -6, 80, 12, C.ink) + shaded(rrect(-46, -30, 20, 60, 6), C.red, -34) + shaded(rrect(26, -30, 20, 60, 6), C.red, 38) + box(-54, -18, 10, 36, C.ink, 4) + box(44, -18, 10, 36, C.ink, 4),
    gem: () => shaded('M-40 -8 L-22 -34 H22 L40 -8 L0 42Z', C.yellow, 8) + line('M-40 -8 H40 M-22 -34 L-12 -8 L0 42 L12 -8 L22 -34', 4) + move(34, -36, .28, star(4, 40, 10, C.red)),
    shake: () => path('M-50 -14 H-16 V22 H-50Z', C.sea) + path('M16 -14 H50 V22 H16Z', C.yellow) + path('M-18 -12 C-4 -22 8 -18 20 -8 L22 16 C8 26 -8 26 -20 18Z', '#fbe0b5') + path('M20 -12 C4 -20 -8 -12 -12 0 C-4 10 4 4 10 0 L22 14Z', '#c9713f') + line('M-8 12 l5 7 M1 13 l5 7 M10 11 l5 6', 3.5),
  };
  ICON.left = () => finger(8, line('M14 -28 H-46 M-30 -44 L-48 -28 L-30 -12', 8, C.red));
  ICON.right = () => finger(-8, line('M-14 -28 H46 M30 -44 L48 -28 L30 -12', 8, C.red));
  ICON.star = () => star(5, 46, 20, C.yellow);
  ICON.selfie = () => box(-48, -42, 96, 84, C.red) + path('M-40 42 C-50 -40 -30 -66 0 -62 C32 -66 50 -40 40 42Z', '#f0a868') + path('M-44 -8 C-50 -60 -20 -76 0 -70 C26 -76 50 -56 44 -8 C34 -36 14 -42 0 -40 C-16 -42 -34 -34 -44 -8Z', C.ink) + oval(-16, -4, 11, 11, '#fff') + oval(18, -4, 11, 11, '#fff') + oval(-13, -6, 5, 5, C.ink) + oval(15, -6, 5, 5, C.ink) + path('M-24 16 H26 C22 40 -18 40 -24 16Z', C.ink) + path('M-20 17 H22 L20 23 H-18Z', C.paper);
  ICON.cap = () => box(-48, -42, 96, 84, C.night) + '<rect x="-48" y="-42" width="96" height="84" fill="url(#dr)" opacity=".35"/>' + `<circle r="27" fill="${C.ink}" stroke="${C.sand}" stroke-width="5"/>` + text(0, 7, 20, '蓋子', C.sand);
  // 相簿的照片。o：{ scene（可省略）, pic, no }；big 時下面印上文字與關卡名稱
  Art.SNAP = [0, 0, 360, 270]; Art.SNAPBIG = [0, 0, 760, 760];
  // 四種構圖 × 五種背景，照編號輪流，整頁看過去才不會都一樣
  const SHOT = [   // 按鈕的位置與大小、圖示的位置與大小（比例）
    { b: [.33, .76, 1], i: [.72, .44, 1] },
    { b: [.5, .84, .8], i: [.5, .34, 1.25] },
    { b: [.68, .9, 1.45], i: [.22, .34, .85] },
    { b: [.22, .72, .62], i: [.64, .46, 1.45] },
  ];
  const BACKS = [
    (w, h, a, b) => box(0, 0, w, h, a) + move(w / 2, h * .5, 1, rayFan(b, 20, w)),
    (w, h, a, b) => box(0, 0, w, h, a) + Array.from({ length: 6 }, (_, i) => box(w * (i + .25) / 6, 0, w / 12, h, b)).join('') + box(0, h * .72, w, h, C.ink),
    (w, h, a, b) => box(0, 0, w, h, a) + Array.from({ length: 24 }, (_, i) => oval(w * ((i % 6) + (i / 6 & 1 ? .75 : .25)) / 6, h * ((i / 6 | 0) + .4) / 4, w * .034, w * .034, b)).join(''),
    (w, h, a, b) => box(0, 0, w, h, a) + oval(w * .5, h * .7, w * .3, w * .3, b) + box(0, h * .7, w, h, C.wood) + line(`M0 ${h * .7} H${w}`, w * .012),
    (w, h, a, b) => box(0, 0, w, h, C.sand) + box(0, h * .62, w, h, a) + Array.from({ length: 8 }, (_, i) => i % 2 ? '' : path(`M${w * i / 8} ${h * .62} H${w * (i + 1) / 8} L${w * (i + 1.5 + (i - 3.5) * .5) / 8} ${h} H${w * (i - .5 + (i - 3.5) * .5) / 8}Z`, b)).join(''),
  ];
  const snap = (o, w, h) => {
    const bg = [C.yellow, C.teal, C.red, C.sea][(o.no + (o.no >> 2)) % 4], ray = { [C.yellow]: '#f6c95c', [C.teal]: '#287a70', [C.red]: '#d23d28', [C.sea]: '#18414f' }[bg];
    let s = BACKS[o.no % 5](w, h, bg, ray) + `<rect y="${h * .74}" width="${w}" height="${h}" fill="url(#dk)" opacity=".25"/>`;
    const lone = !o.scene || o.pic === 'selfie' || o.pic === 'cap', k = h / 270, shot = SHOT[(o.no * 3 + (o.no >> 2)) % 4], [ix, iy, iz] = lone ? [.5, .46, 1.45] : shot.i;
    s += oval(w * ix, h * iy, 66 * k * iz, 66 * k * iz, C.paper) + iconAt(o.pic, w * ix, h * iy, 104 * k * iz);
    if (!lone) {
      const b = o.scene.buttonArt(Art), q = b.thumb || b.box, [ex, ey, er] = o.scene.eye, [bx, by, bz] = shot.b, z = Math.min(150 * k / q[3], 170 * k / q[2]) * bz;
      s += oval(w * bx, h * by, 92 * k * bz, 13 * k * bz, C.ink) + move(w * bx - (q[0] + q[2] / 2) * z, h * by - (q[1] + q[3]) * z, z, b.svg + oval(ex, ey, er + 3, er + 3, C.ink) + oval(ex, ey, er, er, '#fff') + oval(ex + er * (ix - bx), ey - er * .2, er * .5, er * .5, C.ink));
    }
    return s + Array.from({ length: 7 }, (_, i) => move((i + .5) * w / 7, h + 40 * k, .5 * k, path('M-66 90 C-68 6 -40 -8 0 -8 C40 -8 68 6 66 90Z', C.ink) + oval(0, -46, 38, 44, C.ink))).join('');
  };
  const iconAt = (name, x, y, size) => move(x, y, size / 100, ICON[name]());
  Art.snap = o => uri(Art.SNAP, clip('sn', '<rect width="360" height="270"/>', snap(o, 360, 270)));
  Art.snapBig = o => {
    const n = [...o.text].length, lines = Art.wrap(o.text, n > 20 ? Math.min(20, Math.ceil(n / Math.ceil(n / 20)) + 2) : 20);   // 每行差不多長，不要最後只剩一個字
    return uri(Art.SNAPBIG, box(0, 0, 760, 760, C.paper) + move(40, 40, 1, clip('sb', '<rect width="680" height="500"/>', snap(o, 680, 500))) + `<rect x="40" y="40" width="680" height="500" fill="none" stroke="${C.ink}" stroke-width="6"/>`
      + lines.map((t, i) => text(380, 606 + i * 40, 30, esc(t))).join('') + text(380, 734, 20, `${esc(o.title)}　全世界都在等一顆奇怪的按鈕`, C.red));
  };
  // 往畫面外走的人（走路或奔跑）
  const body = (run) => oval(2, -36, 13, 14, '#c9713f') + path('M-12 -38 C-14 -56 18 -56 16 -38 C6 -44 -4 -44 -12 -38Z', C.ink) + path('M-12 -20 H14 L12 14 H-10Z', C.red)
    + line(run ? 'M-8 10 L-22 26 L-40 22 M8 10 L20 26 L12 46' : 'M-4 12 L-16 46 M6 12 L18 44', 9, C.sea) + line(run ? 'M-10 -12 L-28 -20 L-38 -8 M12 -12 L28 2 L40 -10' : 'M-10 -12 L-20 10 M12 -12 L22 8', 8, '#c9713f');
  // 操作示範：手指按住、放開、點一下、按住拖動、先看
  const finger = (y, ring) => ring + move(0, y, 1, path('M-10 -30 C-10 -42 10 -42 10 -30 V2 H22 C32 2 34 10 32 18 L27 44 H-17 L-31 20 C-34 12 -26 8 -20 13 L-10 21Z', C.paper) + `<path d="M-10 -30 C-10 -42 10 -42 10 -30 V2 H22 C32 2 34 10 32 18 L27 44 H-17 L-31 20 C-34 12 -26 8 -20 13 L-10 21Z" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`);
  ICON.hold = () => finger(8, oval(0, -26, 25, 25, C.red) + oval(0, -26, 16, 16, C.yellow));
  ICON.up = () => finger(6, line('M36 6 V-40 M22 -26 L36 -42 L50 -26', 8, C.red));
  ICON.tap = () => finger(8, line('M0 -40 V-52 M-20 -34 L-30 -46 M20 -34 L30 -46', 8, C.red));
  ICON.drag = () => finger(8, line('M-18 -26 H-46 M-34 -38 L-48 -26 L-34 -14 M18 -26 H46 M34 -38 L48 -26 L34 -14', 7, C.red));
  ICON.look = () => oval(0, 0, 48, 32, C.ink) + oval(0, 0, 41, 25, C.paper) + oval(0, 0, 19, 19, C.red) + oval(0, 0, 9, 9, C.ink);
  ICON.walk = () => body(false); ICON.run = () => body(true);
  Art.icon = (name, cls) => img('icon ' + (cls || ''), uri([-54, -54, 108, 108], ICON[name]()));
  Art.iconAt = (name, x, y, size, rot) => move(x, y, size / 100, ICON[name](), rot);   // 畫進背景裡
  // 結算用：墊一個圓底，白色的東西才不會融進卡片
  Art.pic = name => img('icon art-pic', uri([-64, -64, 128, 128], oval(0, 0, 61, 61, C.sand) + move(0, 0, .86, ICON[name]())));

  /* ---------- Safari：把 SVG 圖轉成點陣圖 ----------
     WebKit 每次重畫都會重算 SVG 裡的濾鏡，整場會變得很慢（實測差 3～4 倍）。Chrome 會自己存起來，不用轉。 */
  const slow = () => /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent);
  let bakeNo = 0, baked = [];
  Art.bake = async function (root) {
    if (!slow()) return;
    const no = ++bakeNo, old = baked, done = new Map();
    baked = [];
    const list = [...root.querySelectorAll('#props img,#front img,#btnWrap img,#arm img,#crowd img')];
    for (const i of list) if (i._svg) { i.src = i._svg; i._svg = ''; }   // 視窗大小變了：從原圖重轉
    list.sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight);   // 大張的最花時間，先轉
    old.forEach(u => URL.revokeObjectURL(u));
    for (const i of list) {
      const svg = i.src, w = i.offsetWidth, h = i.offsetHeight;
      if (!w || !h || !svg.startsWith('data:image/svg')) continue;
      try {
        await i.decode();
        if (Math.abs(i.naturalWidth / i.naturalHeight / (w / h) - 1) > .02) continue;   // 比例不同的會變形，留著原圖
        const key = svg + w;
        if (!done.has(key)) {
          const k = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
          cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
          cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height);
          const blob = await new Promise(r => cv.toBlob(r));
          cv.width = cv.height = 0;   // iPhone 的畫布記憶體有限，用完馬上還
          if (!blob) continue;
          const u = URL.createObjectURL(blob), im = new Image();
          if (no !== bakeNo) { URL.revokeObjectURL(u); return; }
          baked.push(u); im.src = u; await im.decode();
          done.set(key, u);
        }
        if (no !== bakeNo) return;   // 已經換關了
        if (i.src === svg) { i._svg = svg; i.src = done.get(key); }
      } catch (err) { /* 轉不了就用原圖 */ }
    }
  };

  /* ---------- 共用的底紋，做成 CSS 變數 ---------- */
  Art.install = function () {
    const tile = (n, inner) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}">${inner}</svg>`).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27')}")`;
    const root = document.documentElement.style;
    root.setProperty('--art-dots', tile(8, `<circle cx="2" cy="2" r="1.5" fill="${C.ink}"/><circle cx="6" cy="6" r="1.5" fill="${C.ink}"/>`));
    root.setProperty('--art-grain', tile(256, '<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .08 0 0 0 0 .05 0 0 0 -2.6 1.45"/></filter><rect width="256" height="256" filter="url(#g)"/>'));
  };
})();
