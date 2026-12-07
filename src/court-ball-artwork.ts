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
