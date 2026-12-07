export const THEME_KEY = "hm-bio-community-theme";
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="paper"||t==="night")document.documentElement.dataset.theme=t}catch(e){}`;
