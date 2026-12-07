// Poskrbi za barvo že pred prvim izrisom, da ob nalaganju ne zasveti svetla stran.
// Tema vedno sledi nastavitvi sistema/brskalnika.
export const themeInitScript = `(function(){try{var t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}})()`;
