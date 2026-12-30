/* 遊戯三昧のヘッダーの動き。ygNight（夜の店）を .nt に渡して始める。
   画面の外にあるときと、端末の「視差効果を減らす」がオンのときは動かさない */
(function (w) {
  var CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toys = new Image(); toys.src = "yg-toys.webp";          // 独楽・猫・焚き火・花丸・桶・風車・提灯・湯気（各160px）
  var STEAM = 7, COL = ["#FF6A45", "#FFC93C", "#5FE0D0", "#FFF3CF", "#FF8FB1", "#8FB4FF"];
  function R(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.random() * a.length | 0]; }

  function loop(root, step) {
    var on = true, last = 0, id = 0;
    var io = new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !id) { last = 0; id = requestAnimationFrame(f); } });
    io.observe(root);
    function f(t) {
      id = 0; if (!root.isConnected) { io.disconnect(); return; }
      var dt = last ? Math.min(.034, (t - last) / 1000) : .016; last = t;
      step(dt, t / 1000); if (on) id = requestAnimationFrame(f);
    }
    id = requestAnimationFrame(f);
  }
  function layer(cv) {
    var c = cv.getContext("2d"), o = { c: c, w: 0, h: 0, p: [] };
    function fit() { var d = Math.min(2, devicePixelRatio || 1); o.w = cv.clientWidth; o.h = cv.clientHeight; cv.width = o.w * d; cv.height = o.h * d; c.setTransform(d, 0, 0, d, 0, 0); }
    fit(); new ResizeObserver(fit).observe(cv);
    o.step = function (dt) {
      c.clearRect(0, 0, o.w, o.h);
      var q = o.p, n = 0;
      for (var i = 0; i < q.length; i++) { var a = q[i]; a.t += dt; c.globalCompositeOperation = "source-over"; if (a.t < 0 || (a.t < a.life && KIND[a.k](c, a, dt, o) !== false)) q[n++] = a; }
      q.length = n; c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    };
    return o;
  }
  var KIND = {
    rocket: function (c, a, dt, o) {
      a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 210 * dt;
      c.globalCompositeOperation = "lighter"; c.globalAlpha = .9; c.strokeStyle = "#FFE2A0"; c.lineWidth = 2.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x - a.vx * .09 + R(-1.5, 1.5), a.y - a.vy * .09); c.stroke();
      if (a.vy > -40) { burst(o, a.x, a.y, a.size); return false; }
    },
    spark: function (c, a, dt) {
      var f = Math.pow(a.drag, dt * 60); a.vx *= f; a.vy = a.vy * f + 46 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
      var u = a.t / a.life; c.globalCompositeOperation = "lighter"; c.globalAlpha = u > .65 ? (1 - u) / .35 * (Math.random() < .3 ? .4 : 1) : 1;
      c.strokeStyle = u > .45 ? a.c2 : a.c; c.lineWidth = a.r; c.lineCap = "round";
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x - a.vx * .13, a.y - a.vy * .13 - .1); c.stroke();
      c.globalAlpha *= .22; c.lineWidth = a.r * 3.6; c.stroke();
    },
    glow: function (c, a) { var u = 1 - a.t / a.life, g = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.s); g.addColorStop(0, a.c); g.addColorStop(1, "rgba(0,0,0,0)"); c.globalCompositeOperation = "lighter"; c.globalAlpha = .3 * u * u; c.fillStyle = g; c.fillRect(a.x - a.s, a.y - a.s, a.s * 2, a.s * 2); },
    steam: function (c, a, dt) {
      a.vx += a.wind * dt; a.vy *= Math.pow(.992, dt * 60); a.x += a.vx * dt; a.y += a.vy * dt; a.a += a.va * dt;
      var u = a.t / a.life, s = a.s * (.35 + 1.25 * Math.sqrt(u)); c.globalAlpha = u > .55 ? (1 - u) / .45 : 1; spr(c, STEAM, a.x, a.y, s, a.a);
    },
    toy: function (c, a, dt) {
      a.vy += 900 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.a += a.va * dt;
      if (a.floor && a.y > a.floor - a.s * .4 && a.vy > 0) { a.y = a.floor - a.s * .4; a.vy *= -.58; a.vx *= .8; a.va *= .75; if (a.vy > -60) a.vy = 0; }
      var u = a.t / a.life; c.globalAlpha = u > .8 ? (1 - u) / .2 : 1; spr(c, a.n, a.x, a.y, a.s * Math.min(1, .3 + a.t * 5), a.a);
    },
    star: function (c, a, dt) { a.x += a.vx * dt; a.y += a.vy * dt; var g = c.createLinearGradient(a.x, a.y, a.x - a.vx * .2, a.y - a.vy * .2); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.globalAlpha = 1 - a.t / a.life; c.strokeStyle = g; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x - a.vx * .2, a.y - a.vy * .2); c.stroke(); }
  };
  function spr(c, n, x, y, s, a) { if (!toys.naturalWidth) return; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(toys, n * 160, 0, 160, 160, -s / 2, -s / 2, s, s); c.restore(); }
  // 花火：菊・二重の輪・湯気と同じうずまき
  function burst(o, x, y, size) {
    if (o.p.length > 1100) return;
    var kind = Math.random(), c1 = pick(COL), c2 = pick(COL), i, n, a, v;
    function add(vx, vy, col, r, life) { o.p.push({ k: "spark", x: x, y: y, vx: vx, vy: vy, c: col, c2: c2, r: r, drag: .955, t: 0, life: life }); }
    o.p.push({ k: "glow", x: x, y: y, c: c1, s: size * 1.9, t: 0, life: .8 });
    if (kind < .36) { n = 84; for (i = 0; i < n; i++) { a = i / n * 6.283 * 2.6; v = size * (.35 + 2.5 * i / n); add(Math.cos(a) * v, Math.sin(a) * v, c1, 3.2, R(1.6, 2)); } }
    else if (kind < .66) { n = 40; for (i = 0; i < n; i++) { a = i / n * 6.283; add(Math.cos(a) * size * 2.7, Math.sin(a) * size * 2.7, c1, 3, 1.6); add(Math.cos(a) * size * 1.4, Math.sin(a) * size * 1.4, c2, 2.6, 1.4); } }
    else { n = 96; for (i = 0; i < n; i++) { a = R(0, 6.283); v = size * 2.9 * Math.sqrt(Math.random()); add(Math.cos(a) * v, Math.sin(a) * v, Math.random() < .3 ? "#FFF3CF" : c1, R(2, 3.2), R(1.2, 1.9)); } }
  }
  function toss(o, x, y, n, vy, spread, size, floor) { var have = 0; o.p.forEach(function (a) { if (a.k === "toy") have++; }); n = Math.min(n, Math.max(1, 34 - have)); for (var i = 0; i < n; i++) o.p.push({ k: "toy", n: Math.random() * 7 | 0, x: x, y: y, vx: R(-spread, spread), vy: -R(.7, 1.15) * vy, a: 0, va: R(-9, 9), s: R(.8, 1.2) * size, t: -i * .035, life: 2.6, floor: floor }); }
  function hop(els, h, gap, delay) { [].forEach.call(els, function (e, i) { e.animate([{ transform: "none" }, { transform: "translateY(" + -h + "%) scale(.92,1.12) rotate(" + (i % 2 ? 7 : -7) + "deg)", offset: .35, easing: "ease-in" }, { transform: "scale(1.14,.82)", offset: .62 }, { transform: "scale(.97,1.05)", offset: .8 }, { transform: "none" }], { duration: 720, delay: (delay || 0) + i * gap, easing: "ease-out" }); }); }
  function spot(el, root, fx, fy) { var a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return { x: a.left - b.left + a.width * fx, y: a.top - b.top + a.height * fy, w: a.width }; }

  /* ===== A 夜の店 ===== */
  w.ygNight = function (root) {
    if (CALM) return;
    var cv = root.querySelectorAll(".fx"), back = layer(cv[0]), front = layer(cv[1]);
    var shop = root.querySelector(".nt-shop"), btn = root.querySelector("#press"), lt = root.querySelectorAll(".lt"), n = 0, puff = 1.05, next = 4.2, fall = 5, wide = function () { return back.w > 999; };
    var side = 0;
    function rocket(delay, big) {
      side = (side + .381) % 1;            // 続けて上げても同じ場所に重ならないように散らす
      var top = R(.14, .5) * back.h, y0 = back.h - 50, v = Math.sqrt(2 * 210 * (y0 - top) + 1600), W = back.w;
      back.p.push({ k: "rocket", x: (.06 + .88 * side) * W, y: y0, vx: R(-26, 26), vy: -v, size: (big || 1) * R(86, 124) * (wide() ? 1.5 : 1), t: -delay, life: 9 });
    }
    function steam(k, push) {
      var s = spot(shop, root, .7275, .205);
      for (var i = 0; i < k; i++) back.p.push({ k: "steam", x: s.x + R(-3, 3), y: s.y, vx: R(-14, 14) * push, vy: -R(46, 66) * push, wind: R(-12, 12), a: R(0, 6), va: R(-2.4, 2.4), s: s.w * .2 * (push > 1 ? R(1, 1.7) : R(.85, 1.15)), t: -i * .05, life: R(1.7, 2.3) });
    }
    function bounce(h, spin) { shop.animate([{ transform: "scale(1.16,.8)" }, { transform: "translateY(" + -h + "px) scale(.9,1.14) rotate(" + spin + "deg)", offset: .4, easing: "ease-in" }, { transform: "scale(1.2,.76)", offset: .72 }, { transform: "scale(.94,1.08)", offset: .87 }, { transform: "none" }], { duration: 760, easing: "ease-out" }); }
    btn.addEventListener("click", function () {
      n++; var end = n >= 10, i;
      btn.animate([{ transform: "rotate(0)" }, { transform: "rotate(30deg) scale(1.1)", offset: .16 }, { transform: "rotate(-23deg) scale(1.06)", offset: .38 }, { transform: "rotate(14deg)", offset: .6 }, { transform: "rotate(-7deg)", offset: .8 }, { transform: "rotate(0)" }], { duration: 1050, easing: "ease-in-out" });
      bounce(end ? 120 : 26 + n * 6, end ? 360 : R(-9, 9)); hop(lt, 16 + n * 2.5, 55);
      shop.classList.add("fast"); setTimeout(function () { shop.classList.remove("fast"); }, end ? 5000 : 1200);
      var s = spot(shop, root, .5, .62); toss(front, s.x, s.y, end ? 30 : 3 + n, end ? 760 : 520 + n * 14, wide() ? 420 : 210, wide() ? 62 : 46, front.h - 42);
      steam(end ? 22 : 4 + n, end ? 2.8 : 1.7);
      for (i = 0; i < (end ? 16 : 1 + (n >> 1)); i++) rocket(i * (end ? .26 : .18), end ? 1.3 : 1);
    });
    // 開いたとき：店が飛び出し、文字が順に降ってきて、花火が3つ
    shop.animate([{ transform: "translateY(110%) scale(.7,1.3)" }, { transform: "translateY(-13%) scale(.88,1.14)", offset: .5, easing: "ease-in" }, { transform: "scale(1.2,.78)", offset: .72 }, { transform: "scale(.95,1.06)", offset: .87 }, { transform: "none" }], { duration: 950, easing: "ease-out" });
    [].forEach.call(lt, function (e, i) { e.animate([{ transform: "translateY(-260%) rotate(" + (i % 2 ? 40 : -40) + "deg)", opacity: 1 }, { transform: "none", offset: .55, easing: "ease-out" }, { transform: "scale(1.2,.74)", offset: .66 }, { transform: "translateY(-14%) scale(.94,1.08)", offset: .82 }, { transform: "none" }], { duration: 900, delay: 220 + i * 130, easing: "ease-in", fill: "backwards" }); });
    rocket(.5, 1.1); rocket(.85, 1); rocket(1.25, 1.25);
    loop(root, function (dt) {
      if ((puff -= dt) < 0) { steam(1, 1); puff = .24; }
      if ((next -= dt) < 0) { rocket(0, 1); if (Math.random() < .45) rocket(.35, .8); next = R(1.8, 3.2); }
      if ((fall -= dt) < 0) { back.p.push({ k: "star", x: R(.3, 1) * back.w, y: R(0, .15) * back.h, vx: -520, vy: 210, t: 0, life: .8 }); fall = R(4, 8); }
      back.step(dt); front.step(dt);
    });
  };

})(window);
