// ============================================================
// ZR X MOD - BOOSTRAP
// Flag menu maked by SkylerModz
// MCPE 0.15.10 + BlockLauncher / Toolbox 3.2.8  (ModPE - Rhino)
// ============================================================

var APP = {
    NAME: "ZR X MOD - BOOSTRAP",
    SHORT: "ZR",
    VERSION: "1.0.0",
    BUILD: "2026.12",
    CREATOR: "SkylerModz",
    FLAG: "Flag menu maked by SkylerModz",
    TARGET: "MCPE 0.15.10 \u00b7 ZR-CLIENT"
};

var ctx = com.mojang.minecraftpe.MainActivity.currentMainActivity.get();
var Button = android.widget.Button;
var LinearLayout = android.widget.LinearLayout;
var FrameLayout = android.widget.FrameLayout;
var PopupWindow = android.widget.PopupWindow;
var ScrollView = android.widget.ScrollView;
var TextView = android.widget.TextView;
var EditText = android.widget.EditText;
var Toast = android.widget.Toast;
var ImageView = android.widget.ImageView;
var SeekBar = android.widget.SeekBar;
var Runnable = java.lang.Runnable;
var View = android.view.View;
var ColorDrawable = android.graphics.drawable.ColorDrawable;
var GradientDrawable = android.graphics.drawable.GradientDrawable;
var Bitmap = android.graphics.Bitmap;
var Color = android.graphics.Color;
var Gravity = android.view.Gravity;
var Animation = android.view.animation.Animation;
var ScaleAnimation = android.view.animation.ScaleAnimation;

// ------------------------------------------------------------
// CONFIG (se guarda sola)
// ------------------------------------------------------------
var KEY = "zrx_boostrap_v1";
var DEF = {
    theme: 0, cA: "", cB: "",
    scale: 1, font: 1, winW: 90, winH: 94, sideW: 108,
    hidden: false, fabX: -1, fabY: -1,
    akOn: false, akHalf: 6, akCd: 3, akCmd: "/kill",
    kbOn: false, kbLabel: "K", kbSize: 46, kbX: -1, kbY: -1,
    fpsOn: false, fpsRadius: 24, fpsInt: 10,
    fpsItems: true, fpsXp: true, fpsArrows: true, fpsGc: false, fpsToast: false
};
var CFG = {};
(function() { for (var k in DEF) CFG[k] = DEF[k]; })();

var THEMES = [
    { name: "Neon Mint", ACCENT: "#FF00E5A8", ACCENT2: "#FF38BDF8" },
    { name: "Violeta",   ACCENT: "#FF8B6CFF", ACCENT2: "#FF5CDFFF" },
    { name: "Rojo Neon", ACCENT: "#FFFF3B5C", ACCENT2: "#FFFFB84C" },
    { name: "Hielo",     ACCENT: "#FF4CC9F0", ACCENT2: "#FF7B8CFF" },
    { name: "Oro",       ACCENT: "#FFFFC857", ACCENT2: "#FFFF7A45" }
];

var C = {
    BG_WIN: "#F5090910", BG_HEAD: "#FF11111C", BG_SIDE: "#FF0D0D16",
    BG_CARD: "#FF14141F", BG_CARD2: "#FF1A1A28",
    BORDER: "#FF26263C", LINE: "#FF202033",
    ACCENT: THEMES[0].ACCENT, ACCENT2: THEMES[0].ACCENT2,
    TEXT_MAIN: "#FFF2F2FA", TEXT_SOFT: "#FF8D8DA8", TEXT_DIM: "#FF55556E",
    DARK: "#FF0A0A10", OFF: "#FF2B2B40", DANGER: "#FFFF4C6A"
};

function isHex(s) { return typeof s == "string" && /^#[0-9A-Fa-f]{8}$/.test(s); }
function clampN(v, lo, hi, def) {
    v = Number(v);
    if (isNaN(v)) return def;
    return Math.max(lo, Math.min(hi, v));
}
function applyColors() {
    var t = THEMES[CFG.theme];
    C.ACCENT = isHex(CFG.cA) ? CFG.cA : t.ACCENT;
    C.ACCENT2 = isHex(CFG.cB) ? CFG.cB : t.ACCENT2;
}
function saveCfg() {
    try { ModPE.saveData(KEY, JSON.stringify(CFG)); } catch (e) {}
}
function loadCfg() {
    try {
        var raw = String(ModPE.readData(KEY));
        if (raw && raw != "null" && raw != "undefined" && raw != "") {
            var o = JSON.parse(raw);
            for (var k in DEF) {
                if (o[k] !== undefined && typeof o[k] == typeof DEF[k]) CFG[k] = o[k];
            }
        }
    } catch (e) {}
    CFG.scale = clampN(CFG.scale, 0.6, 1.5, 1);
    CFG.font = clampN(CFG.font, 0.7, 1.5, 1);
    CFG.winW = clampN(CFG.winW, 50, 100, 90);
    CFG.winH = clampN(CFG.winH, 50, 100, 94);
    CFG.sideW = clampN(CFG.sideW, 70, 180, 108);
    CFG.theme = ((Math.floor(CFG.theme) % THEMES.length) + THEMES.length) % THEMES.length;
    CFG.akHalf = Math.round(clampN(CFG.akHalf, 1, 20, 6));
    CFG.akCd = Math.round(clampN(CFG.akCd, 1, 30, 3));
    CFG.kbSize = Math.round(clampN(CFG.kbSize, 36, 80, 46));
    CFG.fpsRadius = Math.round(clampN(CFG.fpsRadius, 0, 64, 24));
    CFG.fpsInt = Math.round(clampN(CFG.fpsInt, 3, 60, 10));
    CFG.akCmd = String(CFG.akCmd).substring(0, 120);
    CFG.kbLabel = String(CFG.kbLabel).substring(0, 4);
    applyColors();
}
loadCfg();

// ------------------------------------------------------------
// HELPERS DE UI
// ------------------------------------------------------------
var inWorld = false;
var MENU = null, FAB = null, BIND = null;
var ui = { holder: null, tabs: {}, scroll: null, page: "Switches" };

function dip(dp) { return Math.ceil(dp * ctx.getResources().getDisplayMetrics().density * CFG.scale); }
function runUi(fn) {
    ctx.runOnUiThread(new Runnable({ run: function() {
        try { fn(); } catch (e) { toast("UI error: " + e); }
    }}));
}
function toast(msg) {
    ctx.runOnUiThread(new Runnable({ run: function() {
        try { Toast.makeText(ctx, String(msg), 0).show(); } catch (e) {}
    }}));
}
function hex2(n) { var h = n.toString(16).toUpperCase(); return h.length < 2 ? "0" + h : h; }
function alphaOf(hex, a) { return "#" + hex2(a) + String(hex).substring(3); }
function newFloatArr(n) { return java.lang.reflect.Array.newInstance(java.lang.Float.TYPE, n); }
function newIntArr(n) { return java.lang.reflect.Array.newInstance(java.lang.Integer.TYPE, n); }

function makeRoundedBg(fill, stroke, radius) {
    var d = new GradientDrawable();
    d.setColor(Color.parseColor(fill));
    if (stroke) d.setStroke(dip(1), Color.parseColor(stroke));
    d.setCornerRadius(dip(radius === undefined ? 12 : radius));
    return d;
}
function cornerBg(fill, stroke, tl, tr, br, bl) {
    var d = new GradientDrawable();
    d.setColor(Color.parseColor(fill));
    if (stroke) d.setStroke(dip(1), Color.parseColor(stroke));
    var r = newFloatArr(8), v = [tl, tl, tr, tr, br, br, bl, bl];
    for (var i = 0; i < 8; i++) r[i] = dip(v[i]);
    d.setCornerRadii(r);
    return d;
}
function gradBg(c1, c2, radius) {
    var arr = newIntArr(2);
    arr[0] = Color.parseColor(c1); arr[1] = Color.parseColor(c2);
    var g = new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, arr);
    g.setCornerRadius(dip(radius));
    return g;
}
function ovalBg(fill, stroke, strokeDp) {
    var g = new GradientDrawable();
    g.setShape(GradientDrawable.OVAL);
    g.setColor(Color.parseColor(fill));
    if (stroke) g.setStroke(dip(strokeDp || 2), Color.parseColor(stroke));
    return g;
}
function makeTxt(value, size, color, bold) {
    var t = new TextView(ctx);
    t.setText(String(value)); t.setTextSize(size * CFG.scale * CFG.font);
    t.setTextColor(Color.parseColor(color));
    if (bold) t.setTypeface(null, 1);
    return t;
}
function lp(w, h, l, t, r, b) {
    var p = new LinearLayout.LayoutParams(w, h);
    p.setMargins(l || 0, t || 0, r || 0, b || 0);
    return p;
}
function safeDismiss(p) { try { if (p != null && p.isShowing()) p.dismiss(); } catch (e) {} }
function clickL(fn) { return new View.OnClickListener({ onClick: function(v) { try { fn(v); } catch (e) { toast("Error: " + e); } } }); }

// ------------------------------------------------------------
// COMPONENTES
// ------------------------------------------------------------
function card(layout, horizontal) {
    var c = new LinearLayout(ctx);
    c.setOrientation(horizontal ? 0 : 1);
    c.setBackgroundDrawable(makeRoundedBg(C.BG_CARD, C.LINE, 12));
    c.setPadding(dip(12), dip(10), dip(12), dip(10));
    if (horizontal) c.setGravity(Gravity.CENTER_VERTICAL);
    layout.addView(c, lp(-1, -2, 0, dip(3), 0, dip(3)));
    return c;
}
function section(layout, label) {
    var t = makeTxt(String(label).toUpperCase(), 9, C.ACCENT, true);
    try { t.setLetterSpacing(0.12); } catch (e) {}
    t.setPadding(dip(2), dip(14), 0, dip(3));
    layout.addView(t);
}
function note(layout, text) {
    var t = makeTxt(text, 10, C.TEXT_DIM, false);
    t.setPadding(dip(4), dip(2), dip(4), dip(4));
    layout.addView(t);
}
function pageTitle(layout, title, sub) {
    var h = new LinearLayout(ctx); h.setOrientation(1);
    h.setPadding(dip(2), dip(10), dip(2), dip(6));
    h.addView(makeTxt(title, 18, C.TEXT_MAIN, true));
    if (sub) h.addView(makeTxt(sub, 10, C.TEXT_SOFT, false));
    var line = new View(ctx);
    line.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 2));
    h.addView(line, lp(dip(40), dip(3), 0, dip(8), 0, 0));
    layout.addView(h);
}
function makePill(on) {
    var track = new LinearLayout(ctx), knob = new View(ctx);
    track.setOrientation(0);
    track.addView(knob, lp(dip(18), dip(18), dip(3), dip(3), dip(3), dip(3)));
    var o = { view: track };
    o.paint = function(v) {
        track.setGravity((v ? Gravity.RIGHT : Gravity.LEFT) | Gravity.CENTER_VERTICAL);
        track.setBackgroundDrawable(v ? gradBg(C.ACCENT, C.ACCENT2, 14) : makeRoundedBg(C.OFF, C.BORDER, 14));
        knob.setBackgroundDrawable(ovalBg(v ? "#FFFFFFFF" : C.TEXT_SOFT, null));
    };
    o.paint(on);
    return o;
}
function switchRow(layout, label, desc, get, set, gearPage) {
    var c = card(layout, true);
    var col = new LinearLayout(ctx); col.setOrientation(1);
    col.addView(makeTxt(label, 13, C.TEXT_MAIN, true));
    if (desc) { var d = makeTxt(desc, 10, C.TEXT_SOFT, false); d.setPadding(0, dip(2), 0, 0); col.addView(d); }
    if (gearPage) {
        var g = makeTxt("Ajustes \u203a", 10, C.ACCENT, true);
        g.setPadding(0, dip(6), dip(14), dip(2));
        g.setOnClickListener(clickL(function() { setPage(gearPage); }));
        col.addView(g);
    }
    c.addView(col, new LinearLayout.LayoutParams(0, -2, 1));
    var pill = makePill(get());
    c.addView(pill.view, new LinearLayout.LayoutParams(dip(44), dip(24)));
    c.setOnClickListener(clickL(function() { var v = !get(); set(v); pill.paint(v); }));
    return c;
}
function seekRow(layout, label, minV, maxV, cur, fmt, onDone) {
    cur = Math.max(minV, Math.min(maxV, cur));
    var c = card(layout, false);
    var top = new LinearLayout(ctx); top.setOrientation(0);
    var value = makeTxt(fmt(cur), 12, C.ACCENT, true); value.setGravity(Gravity.RIGHT);
    top.addView(makeTxt(label, 12, C.TEXT_MAIN, true), new LinearLayout.LayoutParams(0, -2, 1));
    top.addView(value); c.addView(top);
    var sb = new SeekBar(ctx); sb.setMax(maxV - minV); sb.setProgress(cur - minV);
    try {
        var pd = sb.getProgressDrawable();
        try { pd.findDrawableByLayerId(android.R.id.progress).setColorFilter(Color.parseColor(C.ACCENT), android.graphics.PorterDuff.Mode.SRC_IN); }
        catch (e1) { pd.setColorFilter(Color.parseColor(C.ACCENT), android.graphics.PorterDuff.Mode.SRC_IN); }
        sb.getThumb().setColorFilter(Color.parseColor(C.ACCENT), android.graphics.PorterDuff.Mode.SRC_IN);
    } catch (e) {}
    sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener({
        onProgressChanged: function(s, p, fromUser) { value.setText(fmt(p + minV)); },
        onStartTrackingTouch: function(s) { try { s.getParent().requestDisallowInterceptTouchEvent(true); } catch (e) {} },
        onStopTrackingTouch: function(s) { onDone(s.getProgress() + minV); }
    }));
    c.addView(sb, new LinearLayout.LayoutParams(-1, -2));
    return c;
}
function valueRow(layout, label, hint, value, onClick) {
    var c = card(layout, true);
    var col = new LinearLayout(ctx); col.setOrientation(1);
    col.addView(makeTxt(label, 12, C.TEXT_MAIN, true));
    if (hint) { var h = makeTxt(hint, 10, C.TEXT_SOFT, false); h.setPadding(0, dip(2), 0, 0); col.addView(h); }
    c.addView(col, new LinearLayout.LayoutParams(0, -2, 1));
    var v = makeTxt(value, 12, C.ACCENT, true);
    v.setPadding(dip(10), dip(6), dip(10), dip(6));
    v.setBackgroundDrawable(makeRoundedBg(alphaOf(C.ACCENT, 0x22), alphaOf(C.ACCENT, 0x66), 8));
    c.addView(v);
    c.setOnClickListener(clickL(onClick));
    return c;
}
function actionBtn(layout, label, desc, onClick, primary) {
    var c = card(layout, false);
    if (primary) c.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 12));
    c.addView(makeTxt(label, 13, primary ? C.DARK : C.TEXT_MAIN, true));
    if (desc) { var d = makeTxt(desc, 10, primary ? "#CC0A0A10" : C.TEXT_SOFT, false); d.setPadding(0, dip(3), 0, 0); c.addView(d); }
    c.setOnClickListener(clickL(onClick));
    return c;
}
function chipRow(layout, items) {
    var row = new LinearLayout(ctx); row.setOrientation(0);
    row.setPadding(0, dip(3), 0, dip(3));
    for (var i = 0; i < items.length; i++) (function(it, idx) {
        var t = makeTxt(it.label, 11, it.on ? C.DARK : C.TEXT_SOFT, true);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dip(6), dip(9), dip(6), dip(9));
        t.setBackgroundDrawable(it.on ? gradBg(C.ACCENT, C.ACCENT2, 10) : makeRoundedBg(C.BG_CARD, C.LINE, 10));
        t.setOnClickListener(clickL(it.fn));
        var cl = new LinearLayout.LayoutParams(0, -2, 1);
        cl.setMargins(idx == 0 ? 0 : dip(4), 0, 0, 0);
        row.addView(t, cl);
    })(items[i], i);
    layout.addView(row, new LinearLayout.LayoutParams(-1, -2));
}
function infoRow(layout, k, v, vColor) {
    var r = new LinearLayout(ctx); r.setOrientation(0);
    r.setPadding(0, dip(5), 0, dip(5));
    r.addView(makeTxt(k, 11, C.TEXT_SOFT, false), new LinearLayout.LayoutParams(0, -2, 1));
    var t = makeTxt(v, 11, vColor || C.TEXT_MAIN, true); t.setGravity(Gravity.RIGHT);
    r.addView(t);
    layout.addView(r);
}

// --- Color picker ---
function hsvToInt(h, s, v) { var a = newFloatArr(3); a[0] = h; a[1] = s; a[2] = v; return Color.HSVToColor(a); }
function intToHex(c) { var h = String(java.lang.Integer.toHexString(c & 0xFFFFFF)).toUpperCase(); while (h.length < 6) h = "0" + h; return "#FF" + h; }
function hexToHsv(hex) { var a = newFloatArr(3); Color.colorToHSV(Color.parseColor(hex), a); return [Number(a[0]), Number(a[1]), Number(a[2])]; }
function bindTouch(view, handler) {
    view.setOnTouchListener(new View.OnTouchListener({ onTouch: function(v, e) {
        try {
            var a = e.getAction();
            if (a == 0) v.getParent().requestDisallowInterceptTouchEvent(true);
            if (a == 0 || a == 2) handler(Math.max(0, Math.min(1, e.getX() / v.getWidth())), Math.max(0, Math.min(1, e.getY() / v.getHeight())));
            if (a == 1 || a == 3) v.getParent().requestDisallowInterceptTouchEvent(false);
        } catch (ex) {}
        return true;
    }}));
}
function colorPicker(layout, title, startHex, applyList) {
    var c = card(layout, false); c.addView(makeTxt(title, 12, C.TEXT_MAIN, true));
    var hsv = hexToHsv(startHex), SW = 64, SH = 36, HW = 180;
    var svBmp = Bitmap.createBitmap(SW, SH, Bitmap.Config.ARGB_8888), hueBmp = Bitmap.createBitmap(HW, 1, Bitmap.Config.ARGB_8888);
    var svPix = newIntArr(SW * SH), huePix = newIntArr(HW), hueBase = [];
    for (var i = 0; i < HW; i++) hueBase.push(hsvToInt(i / (HW - 1) * 360, 1, 1));
    var svView = new ImageView(ctx), hueView = new ImageView(ctx);
    svView.setScaleType(ImageView.ScaleType.FIT_XY); hueView.setScaleType(ImageView.ScaleType.FIT_XY);
    var swatch = new TextView(ctx), hexTv = makeTxt("", 12, C.TEXT_MAIN, true);
    function renderSV() {
        var base = hsvToInt(hsv[0], 1, 1), br = (base >> 16) & 255, bg = (base >> 8) & 255, bb = base & 255;
        for (var y = 0; y < SH; y++) {
            var v = 1 - y / (SH - 1);
            for (var x = 0; x < SW; x++) {
                var s = x / (SW - 1), r = Math.round((br * s + 255 * (1 - s)) * v), g = Math.round((bg * s + 255 * (1 - s)) * v), b = Math.round((bb * s + 255 * (1 - s)) * v);
                svPix[y * SW + x] = (255 << 24) | (r << 16) | (g << 8) | b;
            }
        }
        svBmp.setPixels(svPix, 0, SW, 0, 0, SW, SH); svView.setImageBitmap(svBmp);
    }
    function renderHue() {
        for (var i = 0; i < HW; i++) huePix[i] = hueBase[i];
        var x = Math.round(hsv[0] / 360 * (HW - 1));
        for (var k = -1; k <= 1; k++) if (x + k >= 0 && x + k < HW) huePix[x + k] = -1;
        hueBmp.setPixels(huePix, 0, HW, 0, 0, HW, 1); hueView.setImageBitmap(hueBmp);
    }
    function currentHex() { return intToHex(hsvToInt(hsv[0], hsv[1], hsv[2])); }
    function preview() { var h = currentHex(); swatch.setBackgroundDrawable(makeRoundedBg(h, C.BORDER, 8)); hexTv.setText(h.replace("#FF", "#")); }
    bindTouch(svView, function(x, y) { hsv[1] = x; hsv[2] = 1 - y; renderSV(); preview(); });
    bindTouch(hueView, function(x) { hsv[0] = x * 359.9; renderHue(); renderSV(); preview(); });
    c.addView(svView, lp(-1, dip(120), 0, dip(8), 0, 0));
    c.addView(hueView, lp(-1, dip(24), 0, dip(8), 0, 0));
    var prev = new LinearLayout(ctx); prev.setOrientation(0); prev.setGravity(Gravity.CENTER_VERTICAL);
    prev.addView(swatch, lp(dip(34), dip(34), 0, dip(8), dip(10), 0)); prev.addView(hexTv); c.addView(prev);
    for (var j = 0; j < applyList.length; j++) (function(item) {
        var b = makeTxt(item[0], 12, C.DARK, true); b.setGravity(Gravity.CENTER);
        b.setPadding(dip(10), dip(9), dip(10), dip(9)); b.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 8));
        b.setOnClickListener(clickL(function() { item[1](currentHex()); }));
        c.addView(b, lp(-1, -2, 0, dip(6), 0, 0));
    })(applyList[j]);
    renderHue(); renderSV(); preview();
    return c;
}

// --- Dialogo de texto (comando / nombre de tecla) ---
function promptText(title, cur, maxLen, cb) {
    runUi(function() {
        var et = new EditText(ctx);
        et.setText(String(cur)); et.setSingleLine(true);
        try { et.setSelection(String(cur).length); } catch (e) {}
        var b = new android.app.AlertDialog.Builder(ctx);
        b.setTitle(String(title)); b.setView(et);
        b.setPositiveButton("Guardar", new android.content.DialogInterface.OnClickListener({ onClick: function(d, w) {
            try { cb(String(et.getText().toString()).substring(0, maxLen)); } catch (e) { toast("Error: " + e); }
        }}));
        b.setNegativeButton("Cancelar", new android.content.DialogInterface.OnClickListener({ onClick: function(d, w) {} }));
        b.show();
    });
}

// ------------------------------------------------------------
// FUNCIONES: AUTO-KILL
// ------------------------------------------------------------
var akArmed = true, akLast = 0;
function normCmd(t) {
    t = String(t).replace(/^\s+|\s+$/g, "");
    if (!t.length) return "/kill";
    return t.charAt(0) == "/" ? t : "/" + t;
}
function sendCommand(cmd) {
    try {
        cmd = normCmd(cmd);
        Server.sendChat(cmd);
        return true;
    } catch (e) { toast("No se pudo enviar el comando: " + e); return false; }
}
function healthNow() {
    try { return Number(Entity.getHealth(Player.getEntity())); } catch (e) { return -1; }
}
function fmtHearts(v) { return (v / 2) + " \u2665"; }
function autoKillTick(now) {
    var hp = healthNow();
    if (hp <= 0) { akArmed = true; return; }
    if (hp <= CFG.akHalf) {
        if (akArmed && now - akLast >= CFG.akCd * 1000) {
            akArmed = false; akLast = now;
            sendCommand(CFG.akCmd);
        }
    } else akArmed = true;
}

// ------------------------------------------------------------
// FUNCIONES: FPS-BOOSTER
// ------------------------------------------------------------
var fpsLastRun = 0, fpsStat = { n: 0, t: 0 };
function fpsClean(manual) {
    var removed = 0;
    try {
        var pe = Player.getEntity();
        var px = Entity.getX(pe), py = Entity.getY(pe), pz = Entity.getZ(pe);
        var r2 = CFG.fpsRadius * CFG.fpsRadius;
        var all = Entity.getAll();
        for (var i = 0; i < all.length; i++) {
            var e = all[i];
            if (Number(e) == Number(pe)) continue;
            var t = Number(Entity.getEntityTypeId(e));
            var hit = (t == 64 && CFG.fpsItems) || (t == 69 && CFG.fpsXp) || (t == 80 && CFG.fpsArrows);
            if (!hit) continue;
            var dx = Entity.getX(e) - px, dy = Entity.getY(e) - py, dz = Entity.getZ(e) - pz;
            if (dx * dx + dy * dy + dz * dz >= r2) { Entity.remove(e); removed++; }
        }
        if (CFG.fpsGc || manual === "gc") java.lang.System.gc();
    } catch (ex) { if (manual) toast("FPS-Booster: " + ex); }
    fpsStat.n = removed; fpsStat.t = new Date().getTime();
    if (manual === true || (CFG.fpsToast && removed > 0)) toast("FPS-Booster: " + removed + " entidades limpiadas");
    return removed;
}

// ------------------------------------------------------------
// BOTONES FLOTANTES (icono + keybind): arrastrables, posicion en px
// ------------------------------------------------------------
function makeFloat(label, sizeDp, textSp, pos, bg, txtColor, onTap, onSaved) {
    var size = dip(sizeDp);
    var v = new TextView(ctx);
    v.setText(label); v.setGravity(Gravity.CENTER); v.setTypeface(null, 1);
    v.setTextSize(textSp * CFG.scale); v.setTextColor(Color.parseColor(txtColor));
    v.setPadding(0, 0, 0, 0); v.setBackgroundDrawable(bg);
    var pop = new PopupWindow(v, size, size);
    pop.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
    var ds = ctx.getWindowManager().getDefaultDisplay(), sw = ds.getWidth(), sh = ds.getHeight();
    var st = { sx: 0, sy: 0, lx: 0, ly: 0, moved: false }, slop = dip(6);
    v.setOnTouchListener(new View.OnTouchListener({ onTouch: function(view, e) {
        try {
            var a = e.getAction(), x = e.getRawX(), y = e.getRawY();
            if (a == 0) { st.sx = x; st.sy = y; st.lx = x; st.ly = y; st.moved = false; }
            else if (a == 2) {
                if (!st.moved && (Math.abs(x - st.sx) > slop || Math.abs(y - st.sy) > slop)) st.moved = true;
                if (st.moved) {
                    pos.x = Math.max(0, Math.min(pos.x + Math.round(x - st.lx), sw - size));
                    pos.y = Math.max(0, Math.min(pos.y + Math.round(y - st.ly), sh - size));
                    pop.update(pos.x, pos.y, -1, -1);
                }
                st.lx = x; st.ly = y;
            }
            else if (a == 1) { if (st.moved) onSaved(); else onTap(); }
        } catch (ex) {}
        return true;
    }}));
    return { pop: pop, view: v, show: function() {
        pop.showAtLocation(ctx.getWindow().getDecorView(), Gravity.LEFT | Gravity.TOP, pos.x, pos.y);
    }};
}

// --- Icono principal (arriba) ---
function fabDefaultX(where) {
    var sw = ctx.getWindowManager().getDefaultDisplay().getWidth(), size = dip(46), m = dip(8);
    if (where == "L") return m;
    if (where == "C") return Math.round((sw - size) / 2);
    return sw - size - m;
}
function closeFab() { safeDismiss(FAB != null ? FAB.pop : null); FAB = null; }
function showFab() {
    runUi(function() {
        if (MENU != null && MENU.isShowing()) return;
        if (FAB != null && FAB.pop.isShowing()) return;
        var pos = { x: CFG.fabX, y: CFG.fabY };
        if (pos.x < 0) pos.x = fabDefaultX("R");
        if (pos.y < 0) pos.y = dip(6);
        var hid = CFG.hidden;
        var bg = hid ? new ColorDrawable(Color.TRANSPARENT) : ovalBg("#F0101020", C.ACCENT, 2);
        FAB = makeFloat(hid ? "" : APP.SHORT, 46, 13, pos, bg, hid ? "#00000000" : C.ACCENT,
            function() { openMenu(); },
            function() { CFG.fabX = pos.x; CFG.fabY = pos.y; saveCfg(); });
        if (!hid && !CFG.fpsOn) { // FPS-Booster ON = UI sin animaciones
            var pulse = new ScaleAnimation(1, 1.08, 1, 1.08, Animation.RELATIVE_TO_SELF, 0.5, Animation.RELATIVE_TO_SELF, 0.5);
            pulse.setDuration(900); pulse.setRepeatCount(Animation.INFINITE); pulse.setRepeatMode(Animation.REVERSE);
            FAB.view.startAnimation(pulse);
        }
        FAB.show();
    });
}
function snapFab(where) {
    CFG.fabX = fabDefaultX(where); CFG.fabY = dip(6); saveCfg();
    toast("Icono movido arriba");
}

// --- Boton Keybind ---
function closeBind() { safeDismiss(BIND != null ? BIND.pop : null); BIND = null; }
function syncBind() {
    runUi(function() {
        closeBind();
        if (!CFG.akOn || !CFG.kbOn || !inWorld) return;
        if (MENU != null && MENU.isShowing()) return;
        var pos = { x: CFG.kbX, y: CFG.kbY };
        var ds = ctx.getWindowManager().getDefaultDisplay();
        if (pos.x < 0) pos.x = ds.getWidth() - dip(CFG.kbSize) - dip(10);
        if (pos.y < 0) pos.y = Math.round(ds.getHeight() * 0.55);
        BIND = makeFloat(CFG.kbLabel.length ? CFG.kbLabel : "K", CFG.kbSize, 14, pos,
            gradBg(C.ACCENT2, C.ACCENT, 14), C.DARK,
            function() { sendCommand(CFG.akCmd); },
            function() { CFG.kbX = pos.x; CFG.kbY = pos.y; saveCfg(); });
        BIND.show();
    });
}

// ------------------------------------------------------------
// VENTANA PRINCIPAL
// ------------------------------------------------------------
var TABS = [
    { k: "Switches", l: "Switches" },
    { k: "Auto-Kill", l: "Auto-Kill" },
    { k: "FPS", l: "FPS Booster" },
    { k: "Buttons", l: "Buttons" },
    { k: "Config", l: "Config" },
    { k: "Info", l: "Info" }
];
function openMenu() {
    runUi(function() {
        closeMenu(); closeFab(); closeBind();
        MENU = buildWindow(ui.page);
    });
}
function closeMenu() { safeDismiss(MENU); MENU = null; }
function closeAndRestore() { closeMenu(); showFab(); syncBind(); }
function reopen() { runUi(function() { closeMenu(); MENU = buildWindow(ui.page); }); }

function buildHeader() {
    var h = new LinearLayout(ctx); h.setOrientation(0); h.setGravity(Gravity.CENTER_VERTICAL);
    h.setPadding(dip(12), dip(8), dip(10), dip(8));
    h.setBackgroundDrawable(cornerBg(C.BG_HEAD, null, 18, 18, 0, 0));
    var logo = makeTxt(APP.SHORT, 13, C.DARK, true); logo.setGravity(Gravity.CENTER);
    logo.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 10));
    h.addView(logo, lp(dip(34), dip(34), 0, 0, dip(10), 0));
    var col = new LinearLayout(ctx); col.setOrientation(1);
    var title = makeTxt(APP.NAME, 14, C.TEXT_MAIN, true); title.setSingleLine(true);
    var sub = makeTxt(APP.FLAG, 9, C.TEXT_SOFT, false); sub.setSingleLine(true);
    col.addView(title); col.addView(sub);
    h.addView(col, new LinearLayout.LayoutParams(0, -2, 1));
    var x = makeTxt("X", 12, C.DANGER, true); x.setGravity(Gravity.CENTER);
    x.setBackgroundDrawable(makeRoundedBg("#FF1B1118", "#FF3A1A24", 10));
    x.setOnClickListener(clickL(function() { closeAndRestore(); }));
    h.addView(x, lp(dip(32), dip(32), dip(8), 0, 0, 0));
    return h;
}
function styleTab(key) {
    for (var k in ui.tabs) {
        var t = ui.tabs[k], on = (k == key);
        t.setTextColor(Color.parseColor(on ? C.ACCENT : C.TEXT_SOFT));
        t.setBackgroundDrawable(on ? makeRoundedBg(alphaOf(C.ACCENT, 0x24), alphaOf(C.ACCENT, 0x80), 9) : makeRoundedBg("#00000000", null, 9));
    }
}
function buildWindow(page) {
    ui.page = page || ui.page || "Switches"; ui.tabs = {};
    var d = ctx.getWindowManager().getDefaultDisplay(), sw = d.getWidth(), sh = d.getHeight();
    var W = Math.max(dip(260), Math.min(sw, Math.round(sw * CFG.winW / 100)));
    var H = Math.max(dip(240), Math.min(sh, Math.round(sh * CFG.winH / 100)));
    var sideWidth = Math.min(dip(CFG.sideW), Math.max(dip(72), Math.floor(W * 0.32)));

    var root = new LinearLayout(ctx); root.setOrientation(1);
    root.setBackgroundDrawable(makeRoundedBg(C.BG_WIN, C.BORDER, 18));
    root.addView(buildHeader(), new LinearLayout.LayoutParams(-1, -2));
    var line = new View(ctx); line.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 0));
    root.addView(line, new LinearLayout.LayoutParams(-1, dip(2)));

    var body = new LinearLayout(ctx); body.setOrientation(0);
    var side = new LinearLayout(ctx); side.setOrientation(1);
    side.setBackgroundDrawable(cornerBg(C.BG_SIDE, null, 0, 0, 0, 18));
    side.setPadding(dip(8), dip(10), dip(8), dip(8));
    var navScroll = new ScrollView(ctx), nav = new LinearLayout(ctx);
    navScroll.setVerticalScrollBarEnabled(false); nav.setOrientation(1); navScroll.addView(nav);
    side.addView(navScroll, new LinearLayout.LayoutParams(-1, 0, 1));
    for (var i = 0; i < TABS.length; i++) (function(tab) {
        var t = makeTxt(tab.l, 12, C.TEXT_SOFT, true);
        t.setPadding(dip(10), dip(10), dip(10), dip(10));
        t.setOnClickListener(clickL(function() { setPage(tab.k); }));
        nav.addView(t, lp(-1, -2, 0, dip(2), 0, dip(2)));
        ui.tabs[tab.k] = t;
    })(TABS[i]);
    var foot = makeTxt("v" + APP.VERSION + " \u00b7 " + APP.CREATOR, 8, C.TEXT_DIM, false);
    foot.setGravity(Gravity.CENTER); foot.setPadding(0, dip(6), 0, 0);
    side.addView(foot, new LinearLayout.LayoutParams(-1, -2));

    var holder = new FrameLayout(ctx); ui.holder = holder;
    body.addView(side, new LinearLayout.LayoutParams(sideWidth, -1));
    body.addView(holder, new LinearLayout.LayoutParams(0, -1, 1));
    root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1));

    setPage(ui.page);
    var pop = new PopupWindow(root, W, H);
    pop.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
    pop.setAnimationStyle(android.R.style.Animation_InputMethod);
    pop.showAtLocation(ctx.getWindow().getDecorView(), Gravity.CENTER, 0, 0);
    return pop;
}
function newPage(title, sub) {
    var scroll = new ScrollView(ctx), inner = new LinearLayout(ctx);
    scroll.setVerticalScrollBarEnabled(false);
    inner.setOrientation(1); inner.setPadding(dip(12), dip(2), dip(12), dip(18));
    scroll.addView(inner); ui.scroll = scroll;
    pageTitle(inner, title, sub);
    return inner;
}
function setPage(key) {
    ui.page = key;
    ui.holder.removeAllViews();
    var view;
    if (key == "Auto-Kill") view = pageAutoKill();
    else if (key == "FPS") view = pageFps();
    else if (key == "Buttons") view = pageButtons();
    else if (key == "Config") view = pageConfig();
    else if (key == "Info") view = pageInfo();
    else view = pageSwitches();
    ui.holder.addView(view, new FrameLayout.LayoutParams(-1, -1));
    styleTab(key);
}
function rebuildPage() {
    var y = 0, sc = ui.scroll;
    try { y = sc.getScrollY(); } catch (e) {}
    setPage(ui.page);
    try { ui.scroll.post(new Runnable({ run: function() { ui.scroll.scrollTo(0, y); } })); } catch (e) {}
}

// ------------------------------------------------------------
// PAGINAS
// ------------------------------------------------------------
function pageSwitches() {
    var L = newPage("Switches", "Activa o desactiva los m\u00f3dulos");
    section(L, "M\u00f3dulos");
    switchRow(L, "Auto-Kill",
        "Comando \u00b7 \u2264 " + fmtHearts(CFG.akHalf) + " \u00b7 " + CFG.akCmd,
        function() { return CFG.akOn; },
        function(v) { CFG.akOn = v; akArmed = true; saveCfg(); },
        "Auto-Kill");
    switchRow(L, "FPS-BOOSTER",
        "Limpia drops, XP y flechas lejanas",
        function() { return CFG.fpsOn; },
        function(v) { CFG.fpsOn = v; fpsLastRun = 0; saveCfg(); },
        "FPS");
    note(L, "Toca la tarjeta para activar, o \"Ajustes\" para configurar.");
    return ui.scroll;
}
function pageAutoKill() {
    var L = newPage("Auto-Kill", "Env\u00eda un comando cuando tu vida baja");
    switchRow(L, "Auto-Kill", "Master: activa disparo por vida y keybind",
        function() { return CFG.akOn; },
        function(v) { CFG.akOn = v; akArmed = true; saveCfg(); });
    section(L, "Disparo por vida");
    seekRow(L, "Vida (corazones)", 1, 20, CFG.akHalf, fmtHearts, function(v) { CFG.akHalf = v; saveCfg(); });
    note(L, "Se env\u00eda el comando cuando tengas esa vida o menos. Se vuelve a armar al subir de vida.");
    seekRow(L, "Cooldown", 1, 30, CFG.akCd, function(v) { return v + " s"; }, function(v) { CFG.akCd = v; saveCfg(); });
    section(L, "Comando");
    valueRow(L, "Comando", "Toca para editar (se agrega / si falta)", CFG.akCmd, function() {
        promptText("Comando de Auto-Kill", CFG.akCmd, 120, function(t) { CFG.akCmd = normCmd(t); saveCfg(); rebuildPage(); });
    });
    chipRow(L, [
        { label: "/kill", on: CFG.akCmd == "/kill", fn: function() { CFG.akCmd = "/kill"; saveCfg(); rebuildPage(); } },
        { label: "/gamemode 1", on: CFG.akCmd == "/gamemode 1", fn: function() { CFG.akCmd = "/gamemode 1"; saveCfg(); rebuildPage(); } },
        { label: "/tp ~ 120 ~", on: CFG.akCmd == "/tp @p ~ 120 ~", fn: function() { CFG.akCmd = "/tp @p ~ 120 ~"; saveCfg(); rebuildPage(); } }
    ]);
    section(L, "Keybind");
    switchRow(L, "Keybind", "Bot\u00f3n en pantalla que env\u00eda el comando al tocarlo",
        function() { return CFG.kbOn; },
        function(v) { CFG.kbOn = v; saveCfg(); });
    valueRow(L, "Nombre de la tecla", "Texto del bot\u00f3n (m\u00e1x. 4)", CFG.kbLabel, function() {
        promptText("Nombre de la tecla", CFG.kbLabel, 4, function(t) {
            CFG.kbLabel = t.length ? t : "K"; saveCfg(); rebuildPage();
        });
    });
    seekRow(L, "Tama\u00f1o del bot\u00f3n", 36, 80, CFG.kbSize, function(v) { return v + " dp"; }, function(v) { CFG.kbSize = v; saveCfg(); });
    actionBtn(L, "Restablecer posici\u00f3n del bot\u00f3n", "Aparece en el borde derecho; arr\u00e1stralo donde quieras", function() {
        CFG.kbX = -1; CFG.kbY = -1; saveCfg(); toast("Posici\u00f3n restablecida");
    });
    note(L, "El bot\u00f3n solo aparece con el men\u00fa cerrado, dentro de un mundo, y con Auto-Kill y Keybind activados.");
    section(L, "Prueba");
    actionBtn(L, "Enviar comando ahora", "Prueba: " + CFG.akCmd, function() { if (inWorld && sendCommand(CFG.akCmd)) toast("Enviado: " + normCmd(CFG.akCmd)); else if (!inWorld) toast("Entra a un mundo primero"); }, true);
    return ui.scroll;
}
function pageFps() {
    var L = newPage("FPS Booster", "Reduce carga de entidades lejanas");
    switchRow(L, "FPS-BOOSTER", "Limpieza autom\u00e1tica + UI sin animaciones",
        function() { return CFG.fpsOn; },
        function(v) { CFG.fpsOn = v; fpsLastRun = 0; saveCfg(); });
    section(L, "Limpieza");
    seekRow(L, "Distancia m\u00ednima", 0, 64, CFG.fpsRadius, function(v) { return v == 0 ? "Todo" : v + " bloques"; }, function(v) { CFG.fpsRadius = v; saveCfg(); });
    note(L, "Solo se borra lo que est\u00e9 M\u00c1S LEJOS que esta distancia. Con \"Todo\" se borra tambi\u00e9n lo cercano.");
    seekRow(L, "Intervalo", 3, 60, CFG.fpsInt, function(v) { return v + " s"; }, function(v) { CFG.fpsInt = v; saveCfg(); });
    section(L, "Qu\u00e9 limpiar");
    switchRow(L, "Items en el suelo", null, function() { return CFG.fpsItems; }, function(v) { CFG.fpsItems = v; saveCfg(); });
    switchRow(L, "Orbes de XP", null, function() { return CFG.fpsXp; }, function(v) { CFG.fpsXp = v; saveCfg(); });
    switchRow(L, "Flechas", null, function() { return CFG.fpsArrows; }, function(v) { CFG.fpsArrows = v; saveCfg(); });
    section(L, "Extras");
    switchRow(L, "Liberar memoria (GC)", "Llama al recolector de Java en cada limpieza", function() { return CFG.fpsGc; }, function(v) { CFG.fpsGc = v; saveCfg(); });
    switchRow(L, "Avisar al limpiar", "Muestra un toast con lo eliminado", function() { return CFG.fpsToast; }, function(v) { CFG.fpsToast = v; saveCfg(); });
    section(L, "Estado");
    var c = card(L, false);
    infoRow(c, "\u00daltima limpieza", fpsStat.t ? fpsStat.n + " entidades" : "-");
    actionBtn(L, "Limpiar ahora", "Usa la distancia configurada", function() { if (inWorld) fpsClean(true); else toast("Entra a un mundo primero"); rebuildPage(); }, true);
    return ui.scroll;
}
function pageButtons() {
    var L = newPage("Buttons", "Acciones r\u00e1pidas");
    section(L, "Auto-Kill");
    actionBtn(L, "Enviar comando ahora", CFG.akCmd, function() { if (inWorld) { if (sendCommand(CFG.akCmd)) toast("Enviado: " + normCmd(CFG.akCmd)); } else toast("Entra a un mundo primero"); }, true);
    section(L, "FPS Booster");
    actionBtn(L, "Limpiar entidades", "Items / XP / flechas m\u00e1s all\u00e1 de " + (CFG.fpsRadius == 0 ? "0 (todo)" : CFG.fpsRadius + " bloques"), function() { if (inWorld) fpsClean(true); else toast("Entra a un mundo primero"); });
    actionBtn(L, "Liberar memoria (GC)", "Solicita recolecci\u00f3n de basura de Java", function() { java.lang.System.gc(); toast("GC solicitado"); });
    section(L, "Men\u00fa");
    actionBtn(L, "Cerrar men\u00fa", null, function() { closeAndRestore(); });
    return ui.scroll;
}
function pageConfig() {
    var L = newPage("Config", "Apariencia y posici\u00f3n");
    section(L, "Icono flotante");
    chipRow(L, [
        { label: "Top izq.", on: false, fn: function() { snapFab("L"); } },
        { label: "Top centro", on: false, fn: function() { snapFab("C"); } },
        { label: "Top der.", on: false, fn: function() { snapFab("R"); } }
    ]);
    note(L, "Tambi\u00e9n puedes arrastrar el icono; su posici\u00f3n se guarda.");
    switchRow(L, "Hidden Icon", "Icono invisible (toca donde estaba para abrir)",
        function() { return CFG.hidden; }, function(v) { CFG.hidden = v; saveCfg(); });
    section(L, "Tema");
    var row = new LinearLayout(ctx); row.setOrientation(0); row.setPadding(dip(2), dip(4), dip(2), dip(4));
    for (var i = 0; i < THEMES.length; i++) (function(idx) {
        var sel = (CFG.theme == idx && !isHex(CFG.cA) && !isHex(CFG.cB));
        var arr = newIntArr(2); arr[0] = Color.parseColor(THEMES[idx].ACCENT); arr[1] = Color.parseColor(THEMES[idx].ACCENT2);
        var g = new GradientDrawable(GradientDrawable.Orientation.TL_BR, arr);
        g.setShape(GradientDrawable.OVAL); g.setStroke(dip(sel ? 3 : 1), Color.parseColor(sel ? "#FFFFFFFF" : C.BORDER));
        var s = new View(ctx); s.setBackgroundDrawable(g);
        s.setOnClickListener(clickL(function() { CFG.theme = idx; CFG.cA = ""; CFG.cB = ""; applyColors(); saveCfg(); reopen(); }));
        row.addView(s, lp(dip(30), dip(30), 0, 0, dip(10), 0));
    })(i);
    L.addView(row);
    note(L, isHex(CFG.cA) || isHex(CFG.cB) ? "Tema: Personalizado" : "Tema: " + THEMES[CFG.theme].name);
    section(L, "Color personalizado");
    colorPicker(L, "Selector de color", C.ACCENT, [
        ["Aplicar como Acento 1", function(h) { CFG.cA = h; applyColors(); saveCfg(); reopen(); }],
        ["Aplicar como Acento 2", function(h) { CFG.cB = h; applyColors(); saveCfg(); reopen(); }]
    ]);
    section(L, "Tama\u00f1o de interfaz");
    var pct = function(v) { return v + "%"; };
    seekRow(L, "Escala general", 60, 150, Math.round(CFG.scale * 100), pct, function(v) { CFG.scale = v / 100; saveCfg(); reopen(); });
    seekRow(L, "Texto extra", 70, 150, Math.round(CFG.font * 100), pct, function(v) { CFG.font = v / 100; saveCfg(); reopen(); });
    seekRow(L, "Ancho ventana", 50, 100, CFG.winW, pct, function(v) { CFG.winW = v; saveCfg(); reopen(); });
    seekRow(L, "Alto ventana", 50, 100, CFG.winH, pct, function(v) { CFG.winH = v; saveCfg(); reopen(); });
    seekRow(L, "Ancho sidebar", 70, 180, CFG.sideW, function(v) { return v + " dp"; }, function(v) { CFG.sideW = v; saveCfg(); reopen(); });
    section(L, "Restablecer");
    actionBtn(L, "Valores por defecto", "Restaura apariencia, tama\u00f1os e icono", function() {
        CFG.scale = 1; CFG.font = 1; CFG.winW = 90; CFG.winH = 94; CFG.sideW = 108;
        CFG.hidden = false; CFG.fabX = -1; CFG.fabY = -1; CFG.theme = 0; CFG.cA = ""; CFG.cB = "";
        applyColors(); saveCfg(); reopen();
    });
    return ui.scroll;
}
function pageInfo() {
    var L = newPage("Info", "Versi\u00f3n y cr\u00e9ditos");
    var hero = card(L, true);
    var logo = makeTxt(APP.SHORT, 18, C.DARK, true); logo.setGravity(Gravity.CENTER);
    logo.setBackgroundDrawable(gradBg(C.ACCENT, C.ACCENT2, 14));
    hero.addView(logo, lp(dip(52), dip(52), 0, 0, dip(12), 0));
    var col = new LinearLayout(ctx); col.setOrientation(1);
    col.addView(makeTxt(APP.NAME, 14, C.TEXT_MAIN, true));
    col.addView(makeTxt("Versi\u00f3n " + APP.VERSION, 11, C.ACCENT, true));
    col.addView(makeTxt(APP.FLAG, 10, C.TEXT_SOFT, false));
    hero.addView(col, new LinearLayout.LayoutParams(0, -2, 1));
    section(L, "Detalles");
    var d = card(L, false);
    infoRow(d, "Versi\u00f3n", APP.VERSION, C.ACCENT);
    infoRow(d, "Build", APP.BUILD);
    infoRow(d, "Creador", APP.CREATOR, C.ACCENT);
    infoRow(d, "Flag menu", "maked by " + APP.CREATOR);
    infoRow(d, "Compatible con", APP.TARGET);
    var mc = "-"; try { mc = String(ModPE.getMinecraftVersion()); } catch (e) {}
    infoRow(d, "Minecraft detectado", mc);
    section(L, "Estado");
    var s = card(L, false);
    infoRow(s, "Mundo", inWorld ? "Dentro" : "Fuera", inWorld ? C.ACCENT : C.TEXT_SOFT);
    var hp = healthNow();
    infoRow(s, "Vida actual", (inWorld && hp >= 0) ? fmtHearts(hp) : "-");
    infoRow(s, "Auto-Kill", CFG.akOn ? "ON" : "OFF", CFG.akOn ? C.ACCENT : C.TEXT_SOFT);
    infoRow(s, "Keybind", CFG.kbOn ? "ON [" + CFG.kbLabel + "]" : "OFF", CFG.kbOn ? C.ACCENT : C.TEXT_SOFT);
    infoRow(s, "FPS-Booster", CFG.fpsOn ? "ON" : "OFF", CFG.fpsOn ? C.ACCENT : C.TEXT_SOFT);
    section(L, "Incluye");
    var f = card(L, false);
    f.addView(makeTxt("\u2022 Auto-Kill: comando por vida (corazones) + keybind", 10, C.TEXT_SOFT, false));
    f.addView(makeTxt("\u2022 FPS-Booster: limpieza de entidades lejanas", 10, C.TEXT_SOFT, false));
    f.addView(makeTxt("\u2022 Temas, color personalizado y UI ajustable", 10, C.TEXT_SOFT, false));
    note(L, "\u00a9 " + APP.CREATOR + " \u00b7 " + APP.NAME);
    return ui.scroll;
}

// ------------------------------------------------------------
// HOOKS DE MODPE
// ------------------------------------------------------------
var tickN = 0;
function modTick() {
    try {
        if (!inWorld) { inWorld = true; showFab(); syncBind(); }
        tickN++;
        if (tickN % 4 !== 0) return;
        var now = new Date().getTime();
        if (CFG.akOn) autoKillTick(now);
        if (CFG.fpsOn && now - fpsLastRun >= CFG.fpsInt * 1000) { fpsLastRun = now; fpsClean(false); }
    } catch (e) {}
}
function newLevel() { inWorld = true; akArmed = true; showFab(); syncBind(); }
function leaveGame() { inWorld = false; closeMenu(); closeFab(); closeBind(); }

try { toast(APP.NAME + " cargado"); showFab(); } catch (e) { toast("Error al cargar: " + e); }
