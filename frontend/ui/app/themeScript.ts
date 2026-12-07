export const THEME_KEY = 'nas-planetek.theme';

// Poskrbi za barvo že pred prvim izrisom, da ob nalaganju ne zasveti svetla stran.
// Če uporabnik še ni izbral teme, velja nastavitev sistema.
export const themeInitScript = `(function(){try{var s=localStorage.getItem('${THEME_KEY}');var t=s==='dark'||s==='light'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}})()`;
