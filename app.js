(function(){
"use strict";
var H=window.AS_HOURS||[],TEL=window.AS_TEL||"";
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var red=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* menú */
var bur=$(".burger"),mm=$("#mm");
if(bur)bur.addEventListener("click",function(){var on=bur.getAttribute("aria-expanded")!=="true";bur.setAttribute("aria-expanded",on);mm.classList.toggle("on",on);mm.setAttribute("aria-hidden",!on);document.body.style.overflow=on?"hidden":"";});
$$("#mm a").forEach(function(a){a.addEventListener("click",function(){if(bur.getAttribute("aria-expanded")==="true")bur.click();});});

/* cabecera sólida al bajar */
var top=$(".top");var sol=function(){top.classList.toggle("sol",scrollY>40);};addEventListener("scroll",sol,{passive:true});sol();

/* horario */
function dia(d){return(d.getDay()+6)%7}
function min(t){var p=t.split(":");return +p[0]*60+ +p[1]}
function estado(){var n=new Date(),d=dia(n),m=n.getHours()*60+n.getMinutes(),tr=H[d]||[],i,k,j;
  for(i=0;i<tr.length;i++)if(m>=min(tr[i][0])&&m<min(tr[i][1]))return{ab:true,txt:"Abierto ahora · hasta las "+tr[i][1]};
  for(k=0;k<8;k++){var dd=(d+k)%7,t=H[dd]||[];for(j=0;j<t.length;j++)if(k>0||min(t[j][0])>m){
    var nom=k===0?"hoy":k===1?"mañana":["el lunes","el martes","el miércoles","el jueves","el viernes","el sábado","el domingo"][dd];
    return{ab:false,txt:"Cerrado · abre "+nom+" a las "+t[j][0]};}}
  return{ab:false,txt:"Cerrado"};}
$$("[data-estado]").forEach(function(el){var e=estado();el.classList.toggle("ab",e.ab);el.querySelector("span").textContent=e.txt;});
$$(".hor li").forEach(function(li){if(+li.dataset.d===dia(new Date()))li.classList.add("hoy");});

/* vitrina */
var vt=$("[data-vt]");
if(vt){var mv=function(s){var c=vt.querySelector(".vc");vt.scrollBy({left:s*(c.offsetWidth+20),behavior:red?"auto":"smooth"});};
  $("[data-vt-p]").addEventListener("click",function(){mv(-1);});$("[data-vt-n]").addEventListener("click",function(){mv(1);});}

/* aparición y profundidad */
var rv=$$(".sec-h,.vc,.pr-t,.jy-t,.ps li,.op,.pu-t");
if(!red&&"IntersectionObserver" in window){rv.forEach(function(e){e.classList.add("rv");});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);}});},{rootMargin:"0px 0px -8% 0px"});
  rv.forEach(function(e){io.observe(e);});}
var par=$$("[data-par]");
if(par.length&&!red&&innerWidth>900){var base=par.map(function(e){return getComputedStyle(e).transform;}),tk=false;
  var mueve=function(){var vh=innerHeight;par.forEach(function(e,i){var r=e.getBoundingClientRect(),c=(r.top+r.height/2-vh/2);var b=base[i]==="none"?"":base[i];e.style.transform=b+" translate3d(0,"+(-c*+e.dataset.par).toFixed(1)+"px,0)";});tk=false;};
  addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(mueve);}},{passive:true});mueve();}

/* ---------- pedido */
var f=$("[data-ped]");
if(!f)return;
var items=$$(".pi",f),cant={};
items.forEach(function(it){cant[it.dataset.k]=0;});
var fmt=function(it,v){if(!v)return"—";return it.dataset.u==="g"?(v>=1000?(v/1000).toString().replace(".",",")+" kg":v+" g"):v+(v===1?" ud.":" uds.");};
var lista=$("[data-tk-l]"),xs=$("[data-tk-x]"),fe=$("[data-tk-f]");
var DIAS=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
var dIn=f.querySelector("[name=dia]"),hSel=f.querySelector("[name=hora]"),av=$("[data-av]");
var iso=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
var fTxt=function(v){if(!v)return"";var p=v.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]);return DIAS[dia(d)]+" "+d.getDate()+" de "+MES[d.getMonth()];};
var hoy=new Date();dIn.min=iso(hoy);var mx=new Date();mx.setDate(mx.getDate()+60);dIn.max=iso(mx);
var horas=function(){var v=dIn.value;hSel.innerHTML="";av.hidden=true;
  if(!v){hSel.innerHTML='<option value="">Elige primero el día</option>';return;}
  var p=v.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]),tr=H[dia(d)]||[];
  if(!tr.length){hSel.innerHTML='<option value="">Ese día está cerrado</option>';av.textContent="Los domingos el mercado está cerrado. Elige otro día.";av.hidden=false;return;}
  var now=new Date(),esHoy=iso(now)===v,mNow=now.getHours()*60+now.getMinutes(),ops=[];
  tr.forEach(function(t){for(var m=min(t[0])+30;m<=min(t[1])-15;m+=30){if(esHoy&&m<mNow+90)continue;var h=Math.floor(m/60)+":"+String(m%60).padStart(2,"0");ops.push('<option>'+h+'</option>');}});
  if(!ops.length){hSel.innerHTML='<option value="">Hoy ya no da tiempo</option>';av.textContent="Para hoy ya no da tiempo a prepararlo. Elige otro día.";av.hidden=false;return;}
  hSel.innerHTML=ops.join("");
  if(esHoy){av.textContent="Para hoy, mejor confírmalo también por teléfono: 635 98 41 75.";av.hidden=false;}
};
var ticket=function(){
  var n=new Date();fe.textContent=n.getDate()+"/"+(n.getMonth()+1)+"/"+n.getFullYear()+" · "+n.getHours()+":"+String(n.getMinutes()).padStart(2,"0");
  var ls=items.filter(function(it){return cant[it.dataset.k]>0;}).map(function(it){return'<li><span>'+it.dataset.n+'</span><b>'+fmt(it,cant[it.dataset.k])+'</b></li>';});
  var otro=f.querySelector("[name=otro]").value.trim();if(otro)ls.push('<li><span>'+otro.replace(/[<&>]/g,"")+'</span><b>?</b></li>');
  var tbl=$(".tb.on");if(tbl&&tbl.dataset.tabla==="regalo")ls.unshift('<li><span>Lote para regalar, lo elegimos nosotros</span><b>1</b></li>');
  lista.innerHTML=ls.length?ls.join(""):'<li class="tk-v">Tu pedido aparecerá aquí.</li>';
  var ex=[["Preparado",f.querySelector("[name=corte]:checked").value]];
  if(f.querySelector("[name=vacio]").checked)ex.push(["Envasado","Al vacío"]);
  if(f.querySelector("[name=regalo]").checked)ex.push(["Para","Regalo"]);
  ex.push(["Recogida",dIn.value?fTxt(dIn.value)+(hSel.value?", "+hSel.value:""):"Sin elegir"]);
  xs.innerHTML=ex.map(function(e){return"<dt>"+e[0]+"</dt><dd>"+e[1]+"</dd>";}).join("");
};
var pon=function(it,v){v=Math.max(0,Math.min(it.dataset.u==="g"?5000:20,v));cant[it.dataset.k]=v;it.querySelector("output").textContent=fmt(it,v);it.classList.toggle("tiene",v>0);};
items.forEach(function(it){it.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  pon(it,cant[it.dataset.k]+(+b.dataset.m)*(+it.dataset.s));$$(".tb.on").forEach(function(t){if(t.dataset.tabla!=="regalo")t.classList.remove("on");});ticket();});});
var TAB={"2":{igp:100,capricho:100,chorizo:100,queso:150},"4":{igp:150,capricho:150,kobe:100,chorizo:150,queso:200},"regalo":{}};
$$(".tb").forEach(function(t){t.addEventListener("click",function(){var on=!t.classList.contains("on");$$(".tb").forEach(function(x){x.classList.remove("on");});
  items.forEach(function(it){pon(it,0);});
  if(on){t.classList.add("on");var s=TAB[t.dataset.tabla];Object.keys(s).forEach(function(k){var it=items.filter(function(i){return i.dataset.k===k;})[0];if(it)pon(it,s[k]);});
    if(t.dataset.tabla==="regalo")f.querySelector("[name=regalo]").checked=true;}
  ticket();});});
f.addEventListener("change",function(e){if(e.target.name==="dia")horas();ticket();});
f.querySelector("[name=otro]").addEventListener("input",ticket);
var q=new URLSearchParams(location.search),MAP={embutido:"chorizo"};
if(q.get("p")){var k=MAP[q.get("p")]||q.get("p"),it=items.filter(function(i){return i.dataset.k===k;})[0];if(it)pon(it,+it.dataset.s*(it.dataset.u==="g"?2:1));}
if(q.get("regalo")){f.querySelector("[name=regalo]").checked=true;}
horas();ticket();
var dlg=$("[data-ok]");$("[data-ok-x]").addEventListener("click",function(){dlg.close();});
$("[data-enviar]").addEventListener("click",function(){
  var err=$("[data-err]");err.textContent="";
  var ls=items.filter(function(it){return cant[it.dataset.k]>0;}),otro=f.querySelector("[name=otro]").value.trim(),tbl=$(".tb.on");
  if(!ls.length&&!otro&&!(tbl&&tbl.dataset.tabla==="regalo")){err.textContent="Añade al menos un producto o escribe lo que quieres.";return;}
  if(!dIn.value||!hSel.value){err.textContent="Elige el día y la hora a la que pasarás a recogerlo.";dIn.scrollIntoView({behavior:"smooth",block:"center"});return;}
  var nom=f.querySelector("[name=nombre]").value.trim(),tel=f.querySelector("[name=tel]").value.trim();
  if(!nom){err.textContent="Escribe tu nombre.";f.querySelector("[name=nombre]").focus();return;}
  if(tel.replace(/\D/g,"").length<9){err.textContent="Escribe tu teléfono para que podamos confirmarte el pedido.";f.querySelector("[name=tel]").focus();return;}
  var c="AS-"+String(Date.now()).slice(-5);
  var lineas=ls.map(function(it){return"• "+it.dataset.n+": "+fmt(it,cant[it.dataset.k]);});
  if(tbl&&tbl.dataset.tabla==="regalo")lineas.unshift("• Lote para regalar, a vuestra elección");
  if(otro)lineas.push("• Además: "+otro);
  var msg="Hola, quiero hacer un pedido desde la web ("+c+"):\n"+lineas.join("\n")+
    "\n\nPreparado: "+f.querySelector("[name=corte]:checked").value.toLowerCase()+(f.querySelector("[name=vacio]").checked?", envasado al vacío":"")+(f.querySelector("[name=regalo]").checked?", para regalo":"")+
    "\nRecogida en el puesto: "+fTxt(dIn.value)+" a las "+hSel.value+"\nNombre: "+nom+" · Tel. "+tel+"\n\n¿Me confirmáis precio y disponibilidad? Gracias.";
  var url="https://wa.me/34"+TEL+"?text="+encodeURIComponent(msg);
  window.open(url,"_blank","noopener");
  $("[data-ok-c]").textContent=c;$("[data-ok-l]").href=url;if(dlg.showModal)dlg.showModal();
});
})();
/* mapa: solo se carga si lo piden */
(function(){var m=document.querySelector("[data-mapa]");if(!m)return;var b=m.querySelector("[data-mapa-ver]");
  b.addEventListener("click",function(){var f=document.createElement("iframe");f.src=m.dataset.mapa;f.title="Mapa del Mercado del Conde Luna";f.referrerPolicy="no-referrer-when-downgrade";m.innerHTML="";m.appendChild(f);});})();
/* subrayado del lema del pie: se dibuja al llegar abajo */
(function(){var l=document.querySelector("[data-subraya]");if(!l)return;
  if(!("IntersectionObserver" in window)){l.classList.add("on");return;}
  var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){l.classList.add("on");o.disconnect();}},{threshold:.6});o.observe(l);})();
