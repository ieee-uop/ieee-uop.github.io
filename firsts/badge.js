/*
  «الأوائل · The Firsts» badge maker for the IEEE UoP WhatsApp community.
  Everything runs in the visitor's browser: the name and the photo never leave the device,
  nothing is uploaded or stored. The badge is a 1080×1920 PNG (Instagram story size).
  The page closes itself after CLOSE (Amman time, UTC+3).
*/
(function () {
  "use strict";
  var CLOSE = new Date("2027-01-01T00:00:00+03:00");
  var W = 1080, H = 1920;
  var COL = { navy: "#0C2F57", navyDeep: "#0A2747", paper: "#F4ECD8", ink: "#172B4D", yellow: "#F6C445", muted: "#8A7D5E" };

  var TXT = {
    ar: {
      dir: "rtl", tag: "الأوائل", welcome: "أهلًا وسهلًا", line: "من الأوائل بمجتمع IEEE UoP",
      claim: "جزء من IEEE، أكبر منظمة تقنية مهنية بالعالم",
      ctaQ: "بدك تكون من الأوائل؟", ctaWhen: "لحد 31/12 بس", cta: "اعمل باجك:  ieee-uop.github.io/firsts",
      cls: "دفعة 12/2026", strap: "IEEE UoP  •  الأوائل  •  THE FIRSTS  •  ", placeholder: "اسمك هون"
    },
    en: {
      dir: "ltr", tag: "THE FIRSTS", welcome: "Welcome aboard", line: "One of The Firsts · IEEE UoP Community",
      claim: "Part of IEEE, the world’s largest technical\nprofessional organization",
      ctaQ: "Want to be one of The Firsts?", ctaWhen: "Until 31/12", cta: "Make yours:  ieee-uop.github.io/firsts",
      cls: "Joined 12/2026", strap: "IEEE UoP  •  THE FIRSTS  •  الأوائل  •  ", placeholder: "Your name"
    }
  };

  // seeded random so every badge has the same hand-drawn grid
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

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

  function firstLetter(name) {
    var n = (name || "").trim();
    if (!n) return "";
    var ch = Array.from(n)[0];
    return /[a-z]/.test(ch) ? ch.toUpperCase() : ch;
  }

  /* draw(ctx, {name, photo, lang, logo, treasury}) */
  function draw(ctx, o) {
    var L = o.text || TXT[o.lang] || TXT.ar, name = (o.name || "").trim();
    ctx.canvas.setAttribute("dir", L.dir);
    ctx.save();
    ctx.direction = L.dir;
    if (o.only !== "fg") { ctx.fillStyle = COL.navy; ctx.fillRect(0, 0, W, H); grid(ctx); }
    if (o.only === "bg") { ctx.restore(); return; }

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

  window.FirstsBadge = { draw: draw, W: W, H: H, CLOSE: CLOSE, TXT: TXT };
})();
