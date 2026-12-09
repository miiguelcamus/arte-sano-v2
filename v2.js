(function(){
"use strict";
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var red=matchMedia("(prefers-reduced-motion: reduce)").matches;
var movil=function(){return innerWidth<=900};
var cl=function(v,a,b){return Math.max(a,Math.min(b,v))};

/* menú flotante */
var bm=$(".pill-b"),menu=$("#menu");
function abre(on){bm.setAttribute("aria-expanded",on);menu.hidden=!on;document.body.style.overflow=on?"hidden":"";}
bm.addEventListener("click",function(){abre(bm.getAttribute("aria-expanded")!=="true")});
menu.addEventListener("click",function(e){if(e.target===menu||e.target.closest("a"))abre(false)});
addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden)abre(false)});

/* nombre de la sección en la pastilla */
var lab=$("[data-sec]"),secs=[["#inicio","Inicio"],["#mostrador","El mostrador"],["#carta","La carta"],["#probar","Probar antes"],["#puesto","El puesto"],["#preguntas","Preguntas"]].map(function(s){return[$(s[0]),s[1]]});

/* escenas ligadas al scroll */
var hero=$(".hero"),esc=$("[data-esc]"),dest=$("[data-dest]"),pie=$(".pie"),pf=$(".probar-f img");
var dcs=$$(".dc");
function prog(el){var r=el.getBoundingClientRect(),h=el.offsetHeight-innerHeight;return h>0?cl(-r.top/h,0,1):0}
function tick(){
  var y=scrollY,H=innerHeight;
  hero.style.setProperty("--p",cl(y/H,0,1).toFixed(3));
  if(!red){
    var p=prog(esc);esc.style.setProperty("--p",p.toFixed(4));esc.style.setProperty("--q",cl((p-.5)/.3,0,1).toFixed(3));
    if(!movil()){var d=prog(dest);
      dcs.forEach(function(c,i){var fila=i<4?0:1,k=i%4;
        if(fila===0){var t=cl(d/.55,0,1);c.style.setProperty("--d",((1-t)*H*.2).toFixed(1));c.style.setProperty("--s",(1+(1-t)*.12).toFixed(3));c.style.setProperty("--o",1);}
        else{var u=cl((d-.3-k*.08)/.4,0,1);c.style.setProperty("--d",((1-u)*H*.55).toFixed(1));c.style.setProperty("--s",1);c.style.setProperty("--o",u.toFixed(3));}
      });
      dest.style.setProperty("--p",cl(d*2,0,1).toFixed(3));
    }
    if(pf){var r=pf.parentNode.getBoundingClientRect();pf.style.setProperty("--py",((r.top+r.height/2-H/2)*-.08).toFixed(1));}
    var rp=pie.getBoundingClientRect();pie.style.setProperty("--p",cl((H-rp.top)/rp.height,0,1).toFixed(3));
  }
  var act="Inicio";secs.forEach(function(s){if(s[0]&&s[0].getBoundingClientRect().top<H*.5)act=s[1]});
  if(lab.textContent!==act)lab.textContent=act;
}
var pend=false;function onS(){if(!pend){pend=true;requestAnimationFrame(function(){pend=false;tick()})}}
addEventListener("scroll",onS,{passive:true});addEventListener("resize",onS);
if(red){esc.style.setProperty("--p",".55");esc.style.setProperty("--q","1")}
tick();

/* pestañas de la carta */
var tabs=$$(".tabs button"),pans=$$(".lista");
tabs.forEach(function(b){b.addEventListener("click",function(){var i=b.dataset.t;
  tabs.forEach(function(x){x.setAttribute("aria-selected",x===b)});
  pans.forEach(function(p){p.hidden=p.dataset.p!==i});
})});

/* foto flotante que sigue al cursor */
var fl=$(".flota"),fi=fl&&fl.querySelector("img"),mx=0,my=0,fx=0,fy=0,vivo=false;
function sig(){fx+=(mx-fx)*.18;fy+=(my-fy)*.18;fl.style.transform="translate("+(fx+30).toFixed(1)+"px,"+(fy-160).toFixed(1)+"px) rotate("+((mx-fx)*.04).toFixed(2)+"deg)";if(vivo)requestAnimationFrame(sig)}
if(fl&&!red&&matchMedia("(hover:hover)").matches){
  $$(".fila").forEach(function(f){
    f.addEventListener("mouseenter",function(){fi.src=f.dataset.img;fl.classList.add("on");if(!vivo){vivo=true;fx=mx;fy=my;sig()}});
    f.addEventListener("mouseleave",function(){fl.classList.remove("on");vivo=false});
  });
  addEventListener("mousemove",function(e){mx=e.clientX;my=e.clientY},{passive:true});
}

/* aparecer al entrar */
if("IntersectionObserver" in window&&!red){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px"});
  $$(".carta-cab,.probar-t,.probar-f,.opis-cab,.op,.zona-t,.zona-c,.faq-g>div").forEach(function(el){el.classList.add("rev");io.observe(el)});
}

/* mapa bajo demanda */
var mb=$("[data-mapa] button");
if(mb)mb.addEventListener("click",function(){var f=document.createElement("iframe");f.title="Mapa: Mercado del Conde Luna, León";f.loading="lazy";f.referrerPolicy="no-referrer-when-downgrade";f.src="https://www.google.com/maps?q=Mercado+del+Conde+Luna+Le%C3%B3n&output=embed";mb.parentNode.replaceChild(f,mb)});

/* horario: hoy y abierto/cerrado */
var HO=window.AS_HOURS||[];
function dia(d){return(d.getDay()+6)%7}
function mi(t){var p=t.split(":");return +p[0]*60+ +p[1]}
function estado(){var n=new Date(),d=dia(n),m=n.getHours()*60+n.getMinutes(),tr=HO[d]||[],i,k,j;
  for(i=0;i<tr.length;i++)if(m>=mi(tr[i][0])&&m<mi(tr[i][1]))return{ab:true,t:"Abierto ahora · hasta las "+tr[i][1]};
  for(k=0;k<8;k++){var dd=(d+k)%7,t=HO[dd]||[];for(j=0;j<t.length;j++)if(k>0||mi(t[j][0])>m){
    var nom=k===0?"hoy":k===1?"mañana":["el lunes","el martes","el miércoles","el jueves","el viernes","el sábado","el domingo"][dd];
    return{ab:false,t:"Cerrado · abre "+nom+" a las "+t[j][0]}}}
  return{ab:false,t:"Cerrado"}}
$$("[data-estado]").forEach(function(el){var e=estado();el.classList.toggle("ab",e.ab);el.querySelector("span").textContent=e.t});
$$(".hor li").forEach(function(li){if(+li.dataset.d===dia(new Date()))li.classList.add("hoy")});
})();
