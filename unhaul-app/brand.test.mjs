import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { colors } from "./theme.ts";

// Minimal PNG decoder (8-bit RGBA, non-interlaced) so asset checks need no
// third-party dependency.
function decode(path) {
  const buf = readFileSync(path);
  assert.equal(buf.toString("ascii", 1, 4), "PNG", path + " is not a PNG");
  let offset = 8;
  let width = 0,
    height = 0,
    depth = 0,
    type = 0;
  const idat = [];
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const kind = buf.toString("ascii", offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (kind === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      type = data[9];
    } else if (kind === "IDAT") idat.push(data);
    offset += 12 + length;
  }
  assert.equal(depth, 8, path + " must be 8-bit");
  assert.equal(type, 6, path + " must be RGBA (transparency preserved)");
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? pixels[y * stride + x - 4] : 0;
      const b = y ? pixels[(y - 1) * stride + x] : 0;
      const c = x >= 4 && y ? pixels[(y - 1) * stride + x - 4] : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a),
        pb = Math.abs(p - b),
        pc = Math.abs(p - c);
      const predictor = [
        0,
        a,
        b,
        (a + b) >> 1,
        pa <= pb && pa <= pc ? a : pb <= pc ? b : c,
      ][filter];
      pixels[y * stride + x] = (line[x] + predictor) & 255;
    }
  }
  const at = (x, y) => [...pixels.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)];
  return { width, height, at, pixels };
}
const hex = (rgb) =>
  "#" + rgb.slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();

test("official logo and symbol are bundled byte-for-byte", () => {
  for (const [original, copy] of [
    ["../final wala logo.png", "assets/branding/unhaul-logo.png"],
    ["../final wala symbol.png", "assets/branding/unhaul-symbol.png"],
    ["../final wala symbol 2.png", "assets/branding/unhaul-symbol-2.png"],
  ]) {
    if (!existsSync(original)) continue; // originals live outside the app folder
    assert.deepEqual(readFileSync(copy), readFileSync(original));
  }
});

test("launcher, adaptive, splash and notification assets follow Android rules", () => {
  const { expo } = JSON.parse(readFileSync("app.json"));
  const icon = decode(expo.icon);
  assert.equal(icon.width, 1024);
  assert.equal(icon.height, 1024);
  assert.equal(hex(icon.at(0, 0)), "#1E253D", "original navy launcher canvas");
  assert.equal(icon.at(0, 0)[3], 255, "launcher icon is opaque");

  assert.equal(expo.android.adaptiveIcon.backgroundColor, "#1E253D");
  const fg = decode(expo.android.adaptiveIcon.foregroundImage);
  assert.equal(fg.width, 1024);
  // Every pixel distinguishable from the navy canvas stays inside the 66/108 circular safe zone.
  const r = (1024 * 66) / 108 / 2;
  for (let y = 0; y < fg.height; y += 4)
    for (let x = 0; x < fg.width; x += 4)
      if (fg.at(x, y)[3] > 0 && hex(fg.at(x,y)) !== expo.android.adaptiveIcon.backgroundColor)
        assert.ok(Math.hypot(x - 512, y - 512) <= r, `foreground pixel ${x},${y} outside safe zone`);

  for (const path of ["assets/branding/notification-icon.png"]) {
    const image = decode(path);
    for (let i = 0; i < image.pixels.length; i += 4)
      if (image.pixels[i + 3] > 0)
        assert.deepEqual(
          [...image.pixels.subarray(i, i + 3)],
          [255, 255, 255],
          path + " must be a white-only silhouette",
        );
  }
  const notification = JSON.stringify(expo.plugins).includes("./assets/branding/notification-icon.png");
  assert.ok(notification, "notification icon configured");

  const splash = expo.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen")[1];
  assert.equal(splash.backgroundColor, colors.blue);
  decode(splash.image);
});

test("every image referenced in source exists and no retired black remains", () => {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (["node_modules", ".git", ".expo", "dist", "docs", "scripts"].includes(name)) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(tsx?|json)$/.test(name) && !name.endsWith("lock.json")) files.push(path);
    }
  };
  walk(".");
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const [, ref] of text.matchAll(/(?:require\(|")(\.{1,2}\/[^")]+\.png)/g))
      assert.ok(existsSync(join(file, "..", ref)), `${file} references missing ${ref}`);
    assert.ok(!/#111111/i.test(text), `${file} still uses retired brand black #111111`);
  }
});

test("original symbol fits padded native canvases without stretching", () => {
  for (const name of ["adaptive-icon-foreground", "splash-icon"]) {
    const {width, height, pixels} = decode("assets/branding/" + name + ".png");
    let left = width, top = height, right = 0, bottom = 0;
    for (let i = 0; i < width * height; i++) {
      if (!pixels[i * 4 + 3]) continue;
      const x = i % width, y = Math.floor(i / width);
      left = Math.min(x, left); right = Math.max(x, right);
      top = Math.min(y, top); bottom = Math.max(y, bottom);
    }
    assert.ok(Math.abs((right-left+1) * 2665 / 2103 - (bottom-top+1)) <= 1);
    assert.ok(left > 0 && top > 0 && right < width-1 && bottom < height-1);
  }
});
