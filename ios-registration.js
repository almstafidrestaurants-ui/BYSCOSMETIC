/* Native iOS layout shim, does not request GPS, does not lock zoom. */
(() => {
  "use strict";
  let installed=false, frame=0, normalHeight=0, focusTimer=0;
  function install(){
    if(installed || !/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ||
        typeof window.BysSocialAuth?.postMessage!=="function")return;
    installed=true;
    const root=document.documentElement, vv=window.visualViewport;
    root.classList.add("bys-ios-native");
    const isTextField=el=>el?.matches?.("#accountView input:not([type=hidden]):not([type=checkbox]):not([type=radio]), #accountView textarea, #accountView select");
    function sync(){
      frame=0;
      // Do not react to manual pinch zoom: keep accessibility zoom enabled.
      if(vv && Math.abs(vv.scale-1)>.03) return;
      const height=vv?.height||window.innerHeight;
      const focused=isTextField(document.activeElement);
      if(!focused)normalHeight=height;
      const keyboard=focused && normalHeight-height>100;
      root.classList.toggle("bys-ios-keyboard",!!keyboard);
      root.style.setProperty("--bys-ios-viewport-height", Math.round(height)+"px");
      root.style.setProperty("--bys-ios-viewport-top", Math.round(vv?.offsetTop||0)+"px");
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync);};
    normalHeight=vv?.height||window.innerHeight; sync();
    vv?.addEventListener("resize",schedule,{passive:true});
    vv?.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    document.addEventListener("focusin",event=>{
      if(!isTextField(event.target))return;
      clearTimeout(focusTimer);
      focusTimer=setTimeout(()=>{
        if(document.activeElement!==event.target)return;
        const rect=event.target.getBoundingClientRect();
        const top=vv?.offsetTop||0, bottom=top+(vv?.height||innerHeight);
        if(rect.top<top+8 || rect.bottom>bottom-12)
          event.target.scrollIntoView({block:"center",behavior:"instant"});
      },320);
      schedule();
    });
    document.addEventListener("focusout",()=>{clearTimeout(focusTimer);schedule();});
  }
  window.bysInstallIOSRegistration=install;
  install();
})();
