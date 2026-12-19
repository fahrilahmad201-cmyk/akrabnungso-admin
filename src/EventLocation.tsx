import {useEffect,useRef,useState} from 'react';

import L from 'leaflet';

import 'leaflet/dist/leaflet.css';

type Fence={lat:number;lng:number;radius_m:number};

function LocationMap({value,onChange}:{value:Fence;onChange:(v:Fence)=>void}){const host=useRef<HTMLDivElement>(null);const map=useRef<L.Map|null>(null);const circle=useRef<L.Circle|null>(null);const marker=useRef<L.Marker|null>(null);const latest=useRef({value,onChange});latest.current={value,onChange};const[failed,setFailed]=useState(false);

 useEffect(()=>{if(!host.current)return;const initial=latest.current.value;const valid=Number.isFinite(initial.lat)&&Number.isFinite(initial.lng);const m=L.map(host.current,{scrollWheelZoom:false}).setView(valid?[initial.lat,initial.lng]:[-7.612,110.811],valid?18:14);map.current=m;

 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>'}).addTo(m);tiles.on('tileerror',()=>setFailed(true));

 m.on('click',(e:L.LeafletMouseEvent)=>latest.current.onChange({...latest.current.value,lat:e.latlng.lat,lng:e.latlng.lng}));L.control.scale({imperial:false}).addTo(m);const timer=setTimeout(()=>m.invalidateSize(),100);return()=>{clearTimeout(timer);m.remove();map.current=null;marker.current=null;circle.current=null;};},[]);

 useEffect(()=>{const m=map.current;if(!m||!Number.isFinite(value.lat)||!Number.isFinite(value.lng))return;const point:L.LatLngExpression=[value.lat,value.lng];if(!marker.current){marker.current=L.marker(point,{draggable:true,icon:L.divIcon({className:'event-map-pin',html:'<span style="display:block;width:22px;height:22px;border-radius:50%;background:#047857;border:4px solid white;box-shadow:0 2px 8px #0008"></span>',iconSize:[22,22],iconAnchor:[11,11]})}).addTo(m);marker.current.on('dragend',()=>{const p=marker.current!.getLatLng();latest.current.onChange({...latest.current.value,lat:p.lat,lng:p.lng});});}else marker.current.setLatLng(point);

 const radius=Number.isFinite(value.radius_m)?value.radius_m:50;if(!circle.current)circle.current=L.circle(point,{radius,color:'#047857',fillColor:'#34d399',fillOpacity:.22,weight:2,interactive:false}).addTo(m);else circle.current.setLatLng(point).setRadius(radius);m.fitBounds(circle.current.getBounds(),{padding:[35,35],maxZoom:18,animate:false});},[value.lat,value.lng,value.radius_m]);

 return <><div ref={host} aria-label="Peta lokasi acara: klik untuk memilih titik atau geser pin" style={{height:340,minHeight:260,width:'100%',borderRadius:14,zIndex:0,background:'#e4ebe5'}}/>{failed&&<p className="error" role="status">Sebagian peta gagal dimuat. Periksa koneksi internet lalu buka ulang formulir.</p>}</>;}

export function EventLocation({value,onChange}:{value?:Fence|null;onChange:(v:Fence|null)=>void}){const[error,setError]=useState('');const[busy,setBusy]=useState(false);const locate=()=>{setError('');if(!navigator.geolocation){setError('Perangkat tidak mendukung lokasi. Pilih titik pada peta.');return;}setBusy(true);navigator.geolocation.getCurrentPosition(p=>{onChange({lat:p.coords.latitude,lng:p.coords.longitude,radius_m:value?.radius_m||50});setBusy(false);},()=>{setError('Lokasi tidak diperoleh. Pilih titik pada peta.');setBusy(false);},{enableHighAccuracy:true,maximumAge:0,timeout:15000});};const selected=!!value&&Number.isFinite(value.lat)&&Number.isFinite(value.lng);

 return <div className="full panel stack"><label className="checkbox-label"><input type="checkbox" checked={!!value} onChange={e=>onChange(e.target.checked?{lat:NaN,lng:NaN,radius_m:50}:null)}/><span>Wajibkan absensi di lokasi acara</span></label>{value&&<><p className="hint">Klik titik tengah kegiatan pada peta. Geser pin untuk menyesuaikan. Lingkaran hijau menunjukkan area absensi yang diperbolehkan.</p><LocationMap value={value} onChange={onChange}/><p className="small" role="status">{selected?`Titik dipilih · radius ${Number.isFinite(value.radius_m)?value.radius_m:50} meter`:'Belum ada titik acara. Klik peta untuk memilih.'}</p><label className="form-field">Radius absensi (meter)<input type="number" required min={20} max={2000} step={1} value={Number.isFinite(value.radius_m)?value.radius_m:''} onChange={e=>onChange({...value,radius_m:e.target.value===''?NaN:Number(e.target.value)})}/></label><button type="button" className="button secondary" disabled={busy} onClick={locate}>{busy?'Mengambil lokasi…':'Gunakan lokasi saya sebagai titik acara'}</button><p className="hint">Peta memerlukan internet dan dimuat dari OpenStreetMap. GPS peserta wajib saat absensi. Untuk area kerja bakti yang luas, perbesar radius sesuai kebutuhan.</p>{error&&<p className="error" role="alert">{error}</p>}</>}</div>;}

