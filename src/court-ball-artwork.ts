import type {Sport} from "./sport";
export function courtBallImage(highlight: string, shade: string, seam: string): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  ctx.beginPath(); ctx.arc(12, 12, 9.3, 0, Math.PI * 2);
  ctx.save();
  ctx.shadowColor = '#173d3077'; ctx.shadowBlur = 2.5; ctx.shadowOffsetY = 1;
  const fill = ctx.createRadialGradient(9, 8, 1, 12, 12, 12);
  fill.addColorStop(0, highlight); fill.addColorStop(1, shade);
  ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#123d32'; ctx.lineWidth = 1.25; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.translate(12, 12); ctx.rotate(-Math.PI / 8); ctx.translate(-12, -12);
  ctx.beginPath();
  ctx.moveTo(4, 2); ctx.bezierCurveTo(10, 7, 10, 17, 4, 22);
  ctx.moveTo(20, 2); ctx.bezierCurveTo(14, 7, 14, 17, 20, 22);
  ctx.strokeStyle = seam; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
  return ctx.getImageData(0, 0, 48, 48);
}

let iconUrl:string|undefined;
export function courtBallIconUrl(){
 if(!iconUrl){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
  canvas.getContext('2d')!.putImageData(courtBallImage('#efff94','#c3dd42','#36543b'),0,0);
  iconUrl=canvas.toDataURL('image/png');
 }
 return iconUrl;
}

// Lighting colors are independent of sport. Tennis retains its existing renderer.
export function courtSportImage(sport:Sport,highlight:string,shade:string,seam:string):ImageData {
 if(sport==='tennis')return courtBallImage(highlight,shade,seam);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const ctx=canvas.getContext('2d')!;ctx.scale(2,2);
 // Keep a bright paddle face for every lighting state. A white paddle on the
 // white unknown-state fill disappears at map-marker size. Dark perforations
 // make the paddle-and-ball silhouette readable at small map sizes.
 ctx.beginPath();ctx.arc(12,12,10.5,0,Math.PI*2);ctx.fillStyle='#123d32';ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();
 const fill=ctx.createLinearGradient(5,4,18,19);fill.addColorStop(0,'#efff94');fill.addColorStop(1,'#c3dd42');
 ctx.fillStyle=fill;ctx.strokeStyle='#123d32';ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.lineCap='round';
 ctx.save();ctx.translate(10,11);ctx.rotate(-28*Math.PI/180);ctx.translate(-10,-11);
 const paddle=new Path2D('M7.5 2.5h5A3.5 3.5 0 0 1 16 6v4.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 10.5V6a3.5 3.5 0 0 1 3.5-3.5Z');ctx.fill(paddle);ctx.stroke(paddle);
 ctx.fillStyle='#123d32';for(const [x,y] of [[7.5,6],[11,5.8],[14.3,6.5],[7,9.5],[10.5,9.3],[13.7,10]]){ctx.beginPath();ctx.arc(x,y,.55,0,Math.PI*2);ctx.fill();}
 const handle=new Path2D('M8.5 15v5a1.5 1.5 0 0 0 3 0v-5M8.5 18h3');ctx.stroke(handle);ctx.restore();
 ctx.beginPath();ctx.arc(19,16.5,3.2,0,Math.PI*2);ctx.fillStyle='#efff94';ctx.fill();ctx.strokeStyle='#123d32';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#123d32';for(const [x,y] of [[18.4,15.5],[20,16.3],[18.6,17.6]]){ctx.beginPath();ctx.arc(x,y,.45,0,Math.PI*2);ctx.fill();}
 return ctx.getImageData(0,0,48,48);
}
