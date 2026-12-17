const fs=require("node:fs"),{PNG}=require("pngjs");
process.chdir(__dirname + "/..");
const dir='assets/branding/';
function render(src,name,width,box=0,bg=null){
const scale=src.width/width,h=Math.round(src.height/scale),out=new PNG({width:box||width,height:box||h});out.data.fill(0);
if(bg)out.data.fill(Buffer.from([...bg,255]));
for(let y=0;y<h;y++)for(let x=0;x<width;x++){
let a=0,r=0,g=0,b=0;
for(let j=Math.floor(y*scale);j<Math.min(src.height,(y+1)*scale);j++)for(let i=Math.floor(x*scale);i<Math.min(src.width,(x+1)*scale);i++){
let p=4*(j*src.width+i),d=src.data,v=d[p+3]*(Math.min(j+1,(y+1)*scale)-Math.max(j,y*scale))*(Math.min(i+1,(x+1)*scale)-Math.max(i,x*scale));a+=v;r+=v*d[p];g+=v*d[p+1];b+=v*d[p+2]}
if(!a)continue;let k=4*((y+Math.floor((out.height-h)/2))*out.width+x+Math.floor((out.width-width)/2)),alpha=Math.min(1,a/scale/scale/255);
for(let c=0;c<3;c++)out.data[k+c]=Math.round(bg?[r,g,b][c]/a*alpha+bg[c]*(1-alpha):[r,g,b][c]/a);
out.data[k+3]=bg?255:Math.round(alpha*255)}
fs.writeFileSync(dir+name+'.png',PNG.sync.write(out));console.log(name,out.width,out.height)}

for (const [name, target] of [
  ["logo", "unhaul-logo"],
  ["symbol", "unhaul-symbol"],
  ["symbol 2", "unhaul-symbol-2"],
]) {
  fs.copyFileSync("../final wala " + name + ".png", dir + target + ".png");
}
// Scale the complete original tile uniformly. Only the launcher canvas is opaque.
const tile = PNG.sync.read(fs.readFileSync(dir + "unhaul-symbol.png"));
// Extend the original navy background through the square padding.
const sample = 4 * (tile.width * 100 + Math.floor(tile.width / 2));
const navy = Array.from(tile.data.subarray(sample, sample + 3));
render(tile, "app-icon", 790, 1024, navy);
render(tile, "adaptive-icon-foreground", 710, 1024);
render(tile, "splash-icon", 494, 1024);
render(tile, "../favicon", 36, 48, navy);
