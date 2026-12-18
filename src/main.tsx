import React from 'react';

import {createRoot} from 'react-dom/client';

import {HashRouter} from 'react-router-dom';

import '@fontsource/plus-jakarta-sans/latin-400.css';

import '@fontsource/plus-jakarta-sans/latin-500.css';

import '@fontsource/plus-jakarta-sans/latin-600.css';

import '@fontsource/plus-jakarta-sans/latin-700.css';

import '@fontsource/plus-jakarta-sans/latin-800.css';

import '@fontsource/jetbrains-mono/latin-400.css';

import './styles.css';

import App from './App';

const production=(import.meta as unknown as {env:Record<string,string|undefined>}).env.VITE_APP_MODE==='production';
const canonicalHost=['akrabnungso.ahmadfahril.web.id','admin-akrabnungso.ahmadfahril.web.id'].includes(window.location.hostname);
if(production&&canonicalHost&&window.location.protocol==='http:'){
 window.location.replace('https://'+window.location.host+window.location.pathname+window.location.search+window.location.hash);
}else{
createRoot(document.getElementById('root')!).render(<React.StrictMode><HashRouter><App/><footer style={{padding:"20px 16px",textAlign:"center",fontSize:12,lineHeight:1.8,color:"var(--muted, #64748b)"}}>Dibuat oleh Ahmad Fahril<br/>© {new Date().getFullYear()} Ahmad Fahril. Hak kekayaan intelektual atas karya website ini sepenuhnya milik Ahmad Fahril. Seluruh hak dilindungi.<br/><span style={{fontSize:11}}>Komponen pihak ketiga mengikuti lisensi masing-masing.</span></footer></HashRouter></React.StrictMode>);




}
