/**
 * The inline script that applies saved preferences to <html> before first
 * paint. It lives in its own file, free of React imports, so the root layout
 * (a Server Component) can import it.
 */
export const THEME_KEY = "theme";
export const MOTION_KEY = "motion";

/** Runs before hydration. Kept tiny and dependency-free on purpose. */
export const PREFS_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_KEY}");if(t==="dark"||t==="light")d.dataset.theme=t;var m=localStorage.getItem("${MOTION_KEY}");if(m==="reduced"||m==="full")d.dataset.motion=m;}catch(e){}})();`;
