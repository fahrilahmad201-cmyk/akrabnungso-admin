import {createContext,useContext,useEffect,useState,type ReactNode,type FormEvent} from 'react';

import {LockKeyhole,LogIn,ShieldCheck,ArrowRight,Info} from 'lucide-react';

import {request,Logo,PreviewNotice,ThemeButton} from './shared';

import {csrfState} from './session';

export type AuthUser={id:string;username:string;role:string;member_id:string|null};

type AuthData={user:AuthUser;csrf:string;permissions:string[]};

export const AuthContext=createContext<{user:AuthUser;permissions:string[];logout:()=>Promise<void>}>({user:{id:'',username:'',role:'',member_id:null},permissions:[],logout:async()=>{}});

export const useAuth=()=>useContext(AuthContext);

export function AuthGate({children}:{children:ReactNode}){const production=(import.meta as unknown as {env:Record<string,string|undefined>}).env.VITE_APP_MODE==='production';

 const[auth,setAuth]=useState<AuthData|null>(null);const[loading,setLoading]=useState(true);const[setup,setSetup]=useState(false);const[reset,setReset]=useState(!production&&window.location.hash==='#/atur-ulang');const[error,setError]=useState('');const[message,setMessage]=useState('');const[busy,setBusy]=useState(false);

 const[username,setUsername]=useState('');const[password,setPassword]=useState('');const[code,setCode]=useState('');

 const status=async()=>{try{const r=await request<{setup_required:boolean}>('/auth/status');setSetup(r.setup_required);if(!r.setup_required){try{const d=await request<AuthData>('/auth/session');csrfState.value=d.csrf;setAuth(d);}catch{setAuth(null);}}}catch(e){setError((e as Error).message);}finally{setLoading(false);}};

 useEffect(()=>{void status();const expired=()=>{csrfState.value='';setAuth(null);setMessage('Sesi berakhir. Silakan login kembali.');};window.addEventListener('akrab-session-expired',expired);return()=>window.removeEventListener('akrab-session-expired',expired);},[]);

 const submit=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{if(reset&&!setup){await request('/auth/reset-local',{method:'POST',body:JSON.stringify({username,password,recovery_code:code.trim()})});setAuth(null);csrfState.value='';setReset(false);setCode('');setPassword('');window.location.hash='/';setMessage('Password berhasil diganti. Silakan masuk dengan password baru.');}else if(setup){await request('/auth/setup',{method:'POST',body:JSON.stringify({username,password,setup_code:code.trim()})});setSetup(false);setReset(false);setCode('');setPassword('');setMessage('Akun awal berhasil dibuat. Silakan masuk.');}else{const d=await request<AuthData>('/auth/login',{method:'POST',body:JSON.stringify({username,password})});csrfState.value=d.csrf;setAuth(d);setPassword('');}}catch(e){setError((e as Error).message);}finally{setBusy(false);}};

 const logout=async()=>{await request('/auth/logout',{method:'POST'});csrfState.value='';setAuth(null);};

 if(loading)return <div className="auth-page"><p>Memeriksa sesi…</p></div>;

 if(auth&&!reset)return <AuthContext.Provider value={{user:auth.user,permissions:auth.permissions,logout}}>{auth.user.role==='ANGGOTA'?<div className="auth-page"><section className="panel stack"><ShieldCheck/><h1>Akses anggota</h1><p>Akun ini tidak memiliki izin panel pengurus. Gunakan undangan pribadi untuk mengisi absensi.</p><button className="button" onClick={()=>void logout()}>Keluar</button></section></div>:children}</AuthContext.Provider>;

 return <><PreviewNotice/><div className="auth-page"><aside className="auth-story"><Logo/><div className="eyebrow">RUANG PENGURUS · AKSES TERLINDUNGI</div><h1>Kelola dengan tertib.<br/><span>Bergerak dengan aman.</span></h1><p>Agenda, kehadiran, dan data anggota dalam satu ruang kerja privat. Akses data dibatasi sesuai peran pengurus.</p><div className="flex small"><ShieldCheck size={20}/>Sesi privat · Peran terpisah · Bukti terlindungi</div></aside><section className="panel auth-form"><div className="flex between"><div className="stat-icon"><LockKeyhole size={22}/></div><ThemeButton/></div><h2>{setup?'Aktivasi admin pertama':reset?'Atur ulang password admin':'Masuk ke ruang pengurus'}</h2><p className="body-copy">{setup?'Buat akun milik Anda. Tidak ada password bawaan.':reset?'Gunakan nama pengguna admin pertama dan kode aktivasi lokal untuk memilih password baru.':'Gunakan akun pengurus yang telah diaktifkan.'}</p><form onSubmit={e=>void submit(e)} className="stack">{(setup||reset)&&<><label className="form-field">Kode aktivasi<input type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} required minLength={20}/></label><div className="info-strip"><Info size={16}/><span>Buka file <code>akrabnungso-backend/data/setup-code.txt</code> di komputer ini, lalu salin kodenya ke kolom di atas. Jangan bagikan file tersebut.</span></div></>}<label className="form-field">Nama pengguna<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" pattern="[a-zA-Z0-9_.\-]{3,60}" required minLength={3} maxLength={60} placeholder="Nama pengguna pengurus"/></label><label className="form-field">Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={(setup||reset)?'new-password':'current-password'} minLength={12} maxLength={128} required/></label><p className="hint">Minimal 12 karakter. Password tidak ditampilkan atau disimpan di frontend.</p>{message&&<p className="info-strip" role="status">{message}</p>}{error&&<p className="error" role="alert">{error}</p>}<button className="button" disabled={busy}>{busy?'Memproses…':setup?'Buat akun awal':reset?'Simpan password baru':'Masuk'}{(setup||reset)?<ArrowRight size={16}/>:<LogIn size={16}/>}</button>{!setup&&!production&&<button type="button" className="text-link" onClick={()=>{setReset(!reset);setPassword('');setCode('');setError('');setMessage('');window.location.hash=reset?'/':'/atur-ulang';}}>{reset?'Kembali ke login':'Lupa password? Atur ulang secara lokal'}</button>}</form><p className="hint">Cookie HttpOnly digunakan untuk sesi privat pengurus.</p></section></div></>;

}

