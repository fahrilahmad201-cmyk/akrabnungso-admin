// Generic pretrained weights only; no member descriptors are shipped to the browser.

let modelPromise:Promise<typeof import('@vladmandic/face-api')>|undefined;

export async function faceEngine(){

 if(!modelPromise)modelPromise=(async()=>{const f=await import('@vladmandic/face-api');const tf=f.tf as unknown as {ready:()=>Promise<void>;setBackend:(name:string)=>Promise<boolean>};const accelerated=await tf.setBackend('webgl').catch(()=>false);if(!accelerated&&!await tf.setBackend('cpu'))throw Error('Perangkat belum mendukung pemrosesan wajah.');await tf.ready();await Promise.all([f.nets.tinyFaceDetector.loadFromUri('/models'),f.nets.faceLandmark68TinyNet.loadFromUri('/models'),f.nets.faceRecognitionNet.loadFromUri('/models')]);return f;})().catch(e=>{modelPromise=undefined;throw e;});

 return modelPromise;

}

export type FaceSample={descriptor:number[];yaw:number};

export async function readFace(video:HTMLVideoElement):Promise<FaceSample>{

 if(!video.videoWidth||!video.videoHeight)throw Error('Kamera belum siap. Tunggu sesaat.');

 const f=await faceEngine();const results=await f.detectAllFaces(video,new f.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.6})).withFaceLandmarks(true).withFaceDescriptors();

 if(results.length!==1)throw Error(results.length?'Pastikan hanya satu wajah terlihat.':'Wajah belum terdeteksi. Cari pencahayaan lebih terang.');

 const r=results[0];if(r.detection.box.width<video.videoWidth*.15)throw Error('Dekatkan wajah ke kamera.');

 const mid=(a:{x:number;y:number}[])=>a.reduce((s,p)=>({x:s.x+p.x/a.length,y:s.y+p.y/a.length}),{x:0,y:0});

 const left=mid(r.landmarks.getLeftEye()),right=mid(r.landmarks.getRightEye()),nose=r.landmarks.getNose()[3];

 return{descriptor:Array.from(r.descriptor),yaw:(nose.x-(left.x+right.x)/2)/Math.max(1,Math.abs(right.x-left.x))};

}

export function capturePhoto(video:HTMLVideoElement,event:string){const c=document.createElement('canvas');c.width=640;c.height=Math.round(video.videoHeight/video.videoWidth*640);const ctx=c.getContext('2d')!;ctx.drawImage(video,0,0,c.width,c.height);ctx.fillStyle='#123e30dd';ctx.fillRect(0,c.height-65,c.width,65);ctx.fillStyle='#fff';ctx.font='13px sans-serif';ctx.fillText(event.slice(0,70),12,c.height-40);ctx.fillText(new Date().toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB · AKRAB',12,c.height-17);return{filename:'bukti-kamera.webp',data:c.toDataURL('image/webp',.76).split(',')[1]};}

