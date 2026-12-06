/*
  «الأوائل · The Firsts» badge maker for the IEEE UoP WhatsApp community.
  Everything runs in the visitor's browser: the name and the photo never leave the device,
  nothing is uploaded or stored. The badge is a 1080×1920 PNG (Instagram story size).
  The page closes itself after CLOSE (Amman time, UTC+3).
  Two styles: "medal" (gold medal + name plate; medal.jpg = AI-generated photo with empty faces,
  all text drawn here) and "card" (the original lanyard card).
*/
(function () {
  "use strict";
  var CLOSE = new Date("2027-01-01T00:00:00+03:00");
  var W = 1080, H = 1920, TAU = Math.PI * 2;
  var COL = { ink: "#172B4D", gold: "#F6C445", cream: "#F7EBD3", navy: "#0C2F57", navyDeep: "#0A2747", paper: "#F4ECD8", yellow: "#F6C445", muted: "#8A7D5E" };

  var TXT = {
    ar: {
      dir: "rtl", tag: "الأوائل", sub: "THE FIRSTS", line: "من الأوائل بمجتمع IEEE UoP",
      claim: "فرع طلابي لـ IEEE، أكبر منظمة تقنية مهنية بالعالم",
      ctaQ: "بدك تكون من الأوائل؟", ctaWhen: "لحد 31/12 بس", cta: "اعمل باجك:  ieee-uop.github.io/firsts",
      cls: "دفعة 12/2026", placeholder: "اسمك هون",
      welcome: "أهلًا وسهلًا", strap: "IEEE UoP  •  الأوائل  •  THE FIRSTS  •  "
    },
    en: {
      dir: "ltr", tag: "THE FIRSTS", sub: "الأوائل", line: "One of The Firsts · IEEE UoP Community",
      claim: "A student branch of IEEE, the world’s largest\ntechnical professional organization",
      ctaQ: "Want to be one of The Firsts?", ctaWhen: "Until 31/12", cta: "Make yours:  ieee-uop.github.io/firsts",
      cls: "Joined 12/2026", placeholder: "Your name",
      welcome: "Welcome aboard", strap: "IEEE UoP  •  THE FIRSTS  •  الأوائل  •  "
    }
  };

  // medal.jpg is 941×1672 and fills the story; these are its empty panels, in its own pixels
  var S = W / 941;
  var DISC = { x: 465.5 * S, y: 713 * S, r: 276 * S };
  var PLATE = { x: 468.5 * S, y: 1163.5 * S, w: 709 * S, h: 145 * S };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function fitFont(ctx, text, weightFamily, max, min, width) {
    var size = max;
    while (size > min) {
      ctx.font = weightFamily.replace("{s}", size);
      if (ctx.measureText(text).width <= width) break;
      size -= 2;
    }
    ctx.font = weightFamily.replace("{s}", size);
    return size;
  }
  function wrap(ctx, text, width) {
    var words = text.split(" "), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(t).width > width && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function goldFill(ctx, y0, y1) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#FFF0B8"); g.addColorStop(0.45, "#F6C445"); g.addColorStop(1, "#C98A22"); return g;
  }
  var cache = {};
  function tinted(img, col, cropH) {
    var key = (img.src || "") + col + (cropH || "");
    if (cache[key]) return cache[key];
    var c = document.createElement("canvas"), h = cropH ? Math.round(img.height * cropH) : img.height;
    c.width = img.width; c.height = h;
    var g = c.getContext("2d"); g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    return (cache[key] = c);
  }
  function enamel(ctx, x, y, r) { // a little depth on a flat enamel panel
    var e = ctx.createRadialGradient(x - r * 0.3, y - r * 0.45, 10, x, y, r * 1.05);
    e.addColorStop(0, "rgba(70,110,170,0.30)"); e.addColorStop(0.6, "rgba(12,47,87,0)"); e.addColorStop(1, "rgba(0,0,0,0.30)");
    ctx.fillStyle = e; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  /* ── style 1: the medal ── */
  function drawMedal(ctx, o) {
    var L = o.text || TXT[o.lang] || TXT.ar, name = (o.name || "").trim(), rtl = L.dir === "rtl", en = o.lang === "en";
    var dx = DISC.x, dy = DISC.y, dr = DISC.r;
    ctx.canvas.setAttribute("dir", L.dir);
    ctx.save();
    ctx.direction = L.dir;

    // the medal photo fills the story; plain fallback while it loads
    if (o.medal) ctx.drawImage(o.medal, 0, 0, W, H);
    else {
      ctx.fillStyle = "#0A1530"; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 50; ctx.strokeStyle = goldFill(ctx, dy - dr, dy + dr);
      ctx.beginPath(); ctx.arc(dx, dy, dr + 25, 0, TAU); ctx.stroke();
      ctx.fillStyle = "#0C2F57"; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, TAU); ctx.fill();
      roundRect(ctx, PLATE.x - PLATE.w / 2 - 25, PLATE.y - PLATE.h / 2 - 25, PLATE.w + 50, PLATE.h + 50, 24); ctx.fillStyle = goldFill(ctx, PLATE.y - 100, PLATE.y + 100); ctx.fill();
      ctx.fillStyle = "#0C2F57"; ctx.fillRect(PLATE.x - PLATE.w / 2, PLATE.y - PLATE.h / 2, PLATE.w, PLATE.h);
    }
    // let the ribbon rise out of the dark, so the logo sits on calm velvet
    var top = ctx.createLinearGradient(0, 0, 0, 420);
    top.addColorStop(0, "rgba(5,10,24,0.92)"); top.addColorStop(0.55, "rgba(5,10,24,0.55)"); top.addColorStop(1, "rgba(5,10,24,0)");
    ctx.fillStyle = top; ctx.fillRect(0, 0, W, 420);

    if (o.logo) {
      var lg = tinted(o.logo, "#FFFFFF", 0.768), lh = 64, lw = lg.width * lh / lg.height;
      ctx.globalAlpha = 0.96; ctx.drawImage(lg, (W - lw) / 2, 232, lw, lh); ctx.globalAlpha = 1;
    }

    // ── the disc ──
    ctx.save();
    ctx.beginPath(); ctx.arc(dx, dy, dr - 1, 0, TAU); ctx.clip();
    if (o.photo) {
      var iw = o.photo.width, ih = o.photo.height, s = Math.max(2 * dr / iw, 2 * dr / ih), dw = iw * s, dh = ih * s;
      ctx.drawImage(o.photo, dx - dw / 2, dy - dr - Math.max(0, (dh - 2 * dr) * 0.3), dw, dh);
      var sh = ctx.createRadialGradient(dx, dy, dr * 0.72, dx, dy, dr);   // soft vignette so the rim frames the face
      sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(3,10,24,0.45)");
      ctx.fillStyle = sh; ctx.fillRect(dx - dr, dy - dr, 2 * dr, 2 * dr);
    } else {
      enamel(ctx, dx, dy, dr);
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(246,196,69,0.5)";
      ctx.beginPath(); ctx.arc(dx, dy, dr - 20, 0, TAU); ctx.stroke();
      ctx.setLineDash([2, 9]); ctx.beginPath(); ctx.arc(dx, dy, dr - 34, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      if (o.treasury) { var tr = tinted(o.treasury, COL.gold), th = 140, tw = tr.width * th / tr.height; ctx.drawImage(tr, dx - tw / 2, dy - 215, tw, th); }
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      if (en) {
        ctx.direction = "ltr"; ctx.font = "800 96px BadgeBaloo"; ctx.letterSpacing = "4px";
        ctx.fillStyle = goldFill(ctx, dy - 20, dy + 60); ctx.fillText(L.tag, dx + 2, dy + 58); ctx.letterSpacing = "0px";
        ctx.direction = "rtl"; ctx.font = "700 54px BadgeRuqaa"; ctx.fillStyle = COL.cream; ctx.fillText(L.sub, dx, dy + 136);
      } else {
        ctx.direction = "rtl"; ctx.font = "700 160px BadgeRuqaa";
        ctx.fillStyle = goldFill(ctx, dy - 40, dy + 70); ctx.fillText(L.tag, dx, dy + 72);
        ctx.direction = "ltr"; ctx.font = "800 36px BadgeBaloo"; ctx.fillStyle = COL.cream;
        ctx.letterSpacing = "10px"; ctx.fillText(L.sub, dx + 5, dy + 140); ctx.letterSpacing = "0px";
      }
      ctx.shadowColor = "transparent";
    }
    ctx.restore();

    // with a photo, «الأوائل» rides on a gold label across the foot of the disc
    if (o.photo) {
      var lab = en ? "THE FIRSTS" : "الأوائل";
      ctx.font = en ? "800 44px BadgeBaloo" : "700 58px BadgeRuqaa"; ctx.direction = en ? "ltr" : "rtl";
      var lw2 = ctx.measureText(lab).width + 90, ly = dy + dr - 34;
      ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
      roundRect(ctx, dx - lw2 / 2, ly - 38, lw2, 76, 38); ctx.fillStyle = goldFill(ctx, ly - 38, ly + 38); ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(120,80,10,0.6)"; roundRect(ctx, dx - lw2 / 2 + 6, ly - 32, lw2 - 12, 64, 32); ctx.stroke();
      ctx.fillStyle = COL.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(lab, dx, ly + (en ? 3 : 6));
    }

    // ── the name plate ──
    var px = PLATE.x, py = PLATE.y, pw = PLATE.w, ph = PLATE.h;
    ctx.save();
    ctx.beginPath(); ctx.rect(px - pw / 2, py - ph / 2, pw, ph); ctx.clip();
    enamel(ctx, px, py, pw / 2);
    ctx.restore();
    var label = name || L.placeholder, maxW = pw - 90;
    ctx.direction = L.dir; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = name ? "#FFFFFF" : "rgba(255,255,255,0.45)";
    ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    var size = fitFont(ctx, label, "800 {s}px BadgeBaloo", 80, 50, maxW);
    if (ctx.measureText(label).width <= maxW) {
      ctx.fillText(label, px, py + 6);
    } else { // long names: two lines instead of tiny type
      ctx.font = "800 50px BadgeBaloo";
      var nl = wrap(ctx, label, maxW);
      if (nl.length > 2) nl = [nl[0], nl.slice(1).join(" ")];
      var sz = Math.min(fitFont(ctx, nl[0], "800 {s}px BadgeBaloo", 54, 30, maxW), fitFont(ctx, nl[1] || "", "800 {s}px BadgeBaloo", 54, 30, maxW));
      ctx.font = "800 " + sz + "px BadgeBaloo";
      ctx.fillText(nl[0], px, py - sz * 0.55 + 4); ctx.fillText(nl[1] || "", px, py + sz * 0.62 + 4);
    }
    ctx.shadowColor = "transparent";

    // ── under the medal ──
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.direction = L.dir;
    ctx.fillStyle = COL.cream; ctx.font = "800 44px BadgeBaloo";
    ctx.fillText(L.line, 540, 1512);
    ctx.fillStyle = "rgba(247,235,211,0.78)"; ctx.font = "600 30px BadgeBaloo";
    var cl = [];
    L.claim.split("\n").forEach(function (part) { cl = cl.concat(wrap(ctx, part, 900)); });
    for (var k = 0; k < cl.length; k++) ctx.fillText(cl[k], 540, 1556 + k * 40);
    var yy = 1556 + cl.length * 40 + 12;
    ctx.fillStyle = COL.gold; ctx.font = "800 28px BadgeBaloo";
    var c1 = L.cls, c2 = "@ieee.uop", gap = 40;
    var w1 = ctx.measureText(c1).width; ctx.direction = "ltr"; var w2 = ctx.measureText(c2).width; ctx.direction = L.dir;
    var tot = w1 + gap + w2, xr = 540 + tot / 2, xl = 540 - tot / 2;
    ctx.textAlign = rtl ? "right" : "left"; ctx.fillText(c1, rtl ? xr : xl, yy);
    ctx.save(); ctx.direction = "ltr"; ctx.textAlign = rtl ? "left" : "right"; ctx.fillText(c2, rtl ? xl : xr, yy); ctx.restore();
    ctx.fillStyle = "rgba(246,196,69,0.6)"; ctx.beginPath(); ctx.arc(rtl ? xr - w1 - gap / 2 : xl + w1 + gap / 2, yy - 9, 4, 0, TAU); ctx.fill();

    // call to action: tells whoever sees the story where to go
    if (L.ctaQ) {
      var y1 = 1690, g2 = 16;
      ctx.direction = L.dir; ctx.textBaseline = "alphabetic"; ctx.font = "800 42px BadgeBaloo";
      var wq = ctx.measureText(L.ctaQ).width, ww = ctx.measureText(L.ctaWhen).width, t2 = wq + g2 + ww;
      var x0 = rtl ? 540 + t2 / 2 : 540 - t2 / 2;
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillStyle = "#fff"; ctx.fillText(L.ctaQ, x0, y1);
      ctx.fillStyle = COL.gold; ctx.fillText(L.ctaWhen, rtl ? x0 - wq - g2 : x0 + wq + g2, y1);
      ctx.font = "800 35px BadgeBaloo"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      var cw = ctx.measureText(L.cta).width + 76, pyc = 1764;
      ctx.shadowColor = "rgba(246,196,69,0.4)"; ctx.shadowBlur = 26;
      roundRect(ctx, 540 - cw / 2, pyc - 38, cw, 76, 38); ctx.fillStyle = goldFill(ctx, pyc - 38, pyc + 38); ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = COL.ink; ctx.fillText(L.cta, 540, pyc + 3);
    }
    ctx.restore();
  }

  // seeded random so every badge has the same hand-drawn grid
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  var noise = null;
  function paperNoise() {
    if (noise) return noise;
    var c = document.createElement("canvas"); c.width = c.height = 256;
    var x = c.getContext("2d"), r = rng(7), img = x.createImageData(256, 256);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = r();
      img.data[i] = 110; img.data[i + 1] = 92; img.data[i + 2] = 60;
      img.data[i + 3] = v > 0.985 ? 70 : v * 18;
    }
    x.putImageData(img, 0, 0);
    return (noise = c);
  }

  function grid(ctx) {
    var r = rng(11);
    ctx.save();
    ctx.strokeStyle = "rgba(62,120,201,.72)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath();
    for (var x = -20; x < W + 40; x += 150) {
      ctx.moveTo(x + r() * 12, -10);
      ctx.quadraticCurveTo(x + (r() - 0.5) * 30, H / 2, x + (r() - 0.5) * 20, H + 10);
    }
    for (var y = 40; y < H + 40; y += 150) {
      ctx.moveTo(-10, y + r() * 12);
      ctx.quadraticCurveTo(W / 2, y + (r() - 0.5) * 30, W + 10, y + (r() - 0.5) * 20);
    }
    ctx.stroke();
    ctx.restore();
  }

  function strap(ctx, x0, y0, x1, y1, w, text) {
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x0, y0); ctx.rotate(a);
    ctx.shadowColor = "rgba(3,14,32,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = COL.yellow; ctx.fillRect(0, -w / 2, len, w);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(0, -w / 2, len, 4);
    ctx.fillStyle = COL.ink; ctx.font = "800 28px BadgeBaloo"; ctx.textBaseline = "middle"; ctx.direction = "ltr"; ctx.textAlign = "left";
    var s = text + text + text + text, tw = ctx.measureText(s).width, off = -((len * 0.37) % 200);
    ctx.save(); ctx.beginPath(); ctx.rect(0, -w / 2, len, w); ctx.clip();
    ctx.fillText(s, off, 3);
    ctx.restore();
    ctx.restore();
  }

  function firstLetter(name) {
    var n = (name || "").trim();
    if (!n) return "";
    var ch = Array.from(n)[0];
    return /[a-z]/.test(ch) ? ch.toUpperCase() : ch;
  }

  /* ── style 2: the lanyard card ── */
  function drawCard(ctx, o) {
    var L = o.text || TXT[o.lang] || TXT.ar, name = (o.name || "").trim();
    ctx.canvas.setAttribute("dir", L.dir);
    ctx.save();
    ctx.direction = L.dir;
    ctx.fillStyle = COL.navy; ctx.fillRect(0, 0, W, H); grid(ctx);

    // lanyard
    strap(ctx, 370, -40, 512, 350, 86, L.strap);
    strap(ctx, 710, -40, 568, 350, 86, L.strap);

    // card
    var cx = 540, cy = 985, cw = 800, ch = 1220;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-1.4 * Math.PI / 180);
    ctx.shadowColor = "rgba(3,14,32,.6)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 42); ctx.fillStyle = COL.paper; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 42); ctx.clip();
    ctx.fillStyle = ctx.createPattern(paperNoise(), "repeat"); ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    // bottom band
    ctx.fillStyle = COL.yellow; ctx.fillRect(-cw / 2, ch / 2 - 132, cw, 132);
    ctx.fillStyle = "rgba(23,43,77,.12)"; ctx.fillRect(-cw / 2, ch / 2 - 132, cw, 4);
    ctx.restore();

    // slot + clip
    roundRect(ctx, -78, -ch / 2 + 30, 156, 30, 15); ctx.fillStyle = COL.navyDeep; ctx.fill();
    ctx.save(); ctx.translate(0, -ch / 2 + 4);
    var g = ctx.createLinearGradient(-48, 0, 48, 0); g.addColorStop(0, "#9AA3AE"); g.addColorStop(0.5, "#EEF1F4"); g.addColorStop(1, "#8A939E");
    roundRect(ctx, -48, -72, 96, 104, 18); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#6E7884"; ctx.stroke();
    roundRect(ctx, -24, -50, 48, 22, 10); ctx.fillStyle = COL.navyDeep; ctx.fill();
    ctx.restore();

    // logo
    if (o.logo) { var lw = 400, lh = lw * o.logo.height / o.logo.width; ctx.drawImage(o.logo, -lw / 2, -ch / 2 + 90, lw, lh); }

    // tag pill
    ctx.font = "800 40px BadgeBaloo"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var tw = ctx.measureText(L.tag).width + 84, ty = -ch / 2 + 268;
    ctx.save(); ctx.rotate(-1.5 * Math.PI / 180);
    roundRect(ctx, -tw / 2, ty - 36, tw, 72, 36); ctx.fillStyle = COL.ink; ctx.fill();
    ctx.fillStyle = COL.yellow; ctx.fillText(L.tag, 0, ty + 4);
    ctx.restore();

    // photo / monogram
    var py = -130, pr = 150;
    ctx.beginPath(); ctx.arc(0, py, pr + 18, 0, Math.PI * 2); ctx.fillStyle = COL.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, py, pr + 8, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, py, pr, 0, Math.PI * 2); ctx.clip();
    if (o.photo) {
      var iw = o.photo.width, ih = o.photo.height, s = Math.max(2 * pr / iw, 2 * pr / ih), dw = iw * s, dh = ih * s;
      ctx.drawImage(o.photo, -dw / 2, py - pr - Math.max(0, (dh - 2 * pr) * 0.35), dw, dh);
    } else {
      ctx.fillStyle = COL.navy; ctx.fillRect(-pr, py - pr, 2 * pr, 2 * pr);
      var letter = o.mark === "treasury" ? "" : firstLetter(name);
      if (letter) {
        ctx.fillStyle = COL.yellow; ctx.font = "700 180px BadgeRuqaa"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(letter, 0, py + (/[A-Za-z]/.test(letter) ? 10 : -10));
      } else if (o.treasury) {
        var th = 180, tww = th * o.treasury.width / o.treasury.height;
        var tc = document.createElement("canvas"); tc.width = o.treasury.width; tc.height = o.treasury.height;
        var tx = tc.getContext("2d"); tx.drawImage(o.treasury, 0, 0); tx.globalCompositeOperation = "source-in"; tx.fillStyle = COL.yellow; tx.fillRect(0, 0, tc.width, tc.height);
        ctx.drawImage(tc, -tww / 2, py - th / 2, tww, th);
      }
    }
    ctx.restore();

    // welcome + name + line
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COL.muted;
    if (o.lang === "ar") ctx.font = "700 74px BadgeRuqaa"; else ctx.font = "600 50px BadgeBaloo";
    ctx.fillText(L.welcome, 0, 112);

    ctx.fillStyle = name ? COL.ink : "rgba(23,43,77,.3)";
    fitFont(ctx, name || L.placeholder, "800 {s}px BadgeBaloo", 104, 50, 690);
    ctx.fillText(name || L.placeholder, 0, 222);

    ctx.fillStyle = COL.ink; ctx.font = "600 38px BadgeBaloo";
    var lines = [];
    L.line.split("\n").forEach(function (part) { lines = lines.concat(wrap(ctx, part, 660)); });
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 0, 288 + i * 46);
    if (L.claim) {
      var cy0 = 288 + lines.length * 46 + 10;
      ctx.fillStyle = "#3D4F6E"; ctx.font = "600 34px BadgeBaloo";
      var cl = [];
      L.claim.split("\n").forEach(function (part) { cl = cl.concat(wrap(ctx, part, 660)); });
      for (var k = 0; k < cl.length; k++) ctx.fillText(cl[k], 0, cy0 + k * 44);
    }

    // band text
    ctx.fillStyle = COL.ink; ctx.font = "800 38px BadgeBaloo"; ctx.textBaseline = "middle";
    var by = ch / 2 - 62, edge = cw / 2 - 56;
    ctx.save(); ctx.direction = "ltr";
    ctx.textAlign = o.lang === "ar" ? "left" : "right"; ctx.fillText("@ieee.uop", o.lang === "ar" ? -edge : edge, by);
    ctx.restore();
    ctx.textAlign = o.lang === "ar" ? "right" : "left";
    ctx.save(); ctx.direction = L.dir; ctx.fillText(L.cls, o.lang === "ar" ? edge : -edge, by); ctx.restore();

    ctx.restore(); // card

    // call to action under the card: tells whoever sees the story where to go
    if (L.ctaQ) {
      var rtl = L.dir === "rtl", y1 = 1668, gap = 16;
      ctx.textBaseline = "alphabetic"; ctx.font = "800 46px BadgeBaloo";
      var wq = ctx.measureText(L.ctaQ).width, ww = ctx.measureText(L.ctaWhen).width, tot = wq + gap + ww;
      var x0 = rtl ? 540 + tot / 2 : 540 - tot / 2;
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillStyle = "#fff"; ctx.fillText(L.ctaQ, x0, y1);
      ctx.fillStyle = COL.yellow; ctx.fillText(L.ctaWhen, rtl ? x0 - wq - gap : x0 + wq + gap, y1);
      ctx.font = "800 36px BadgeBaloo"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      var pw = ctx.measureText(L.cta).width + 70, pyc = 1740;
      roundRect(ctx, 540 - pw / 2, pyc - 38, pw, 76, 38); ctx.fillStyle = COL.yellow; ctx.fill();
      ctx.fillStyle = COL.ink; ctx.fillText(L.cta, 540, pyc + 3);
    }
    ctx.restore();
  }

  /* draw(ctx, {style, name, photo, lang, logo, treasury, medal}) — style "medal" (default) or "card" */
  function draw(ctx, o) { return o.style === "card" ? drawCard(ctx, o) : drawMedal(ctx, o); }

  window.FirstsBadge = { draw: draw, W: W, H: H, CLOSE: CLOSE, TXT: TXT, STYLES: ["medal", "card"] };
})();
