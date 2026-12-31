"use strict";
(function(){
var L=window.OHCPLearn,esc=L.esc,MODULE={id:"cite-passage",version:"0.1",title:"Find a passage and cite it exactly"},SITE="https://explorer.criminologystories.com";
var STEPS=["Start","Search well","Quote exactly","Cite it","First passage","Second passage","Finish"];
var CTX={same:"It means the same in context",changes:"The context changes what it means",cant_tell:"I can't tell"};
var WHO={right:"The named speaker seems right",wrong:"It looks like someone else is talking",cant_tell:"I can't tell"};
var PARTS=[["who","who is speaking"],["int","whose interview it is"],["year","the year"],["proj","Oral History of Criminology Project"],["link","the link to the passage"],["lic","the licence, CC BY-NC-SA 4.0"]];
var blank=function(){return {url:"",got:null,quote:"",self:false,ctx:"",who:"",cite:""};};
var fresh=function(){return {step:0,q1:"",q2:"",q3:"",p:[blank(),blank()],name:"",on:""};};
var st=L.store("ohcp-learn:cite-passage",fresh),S=st.load();
function save(){st.save(S);}
function $(q){return document.querySelector(q);}
function norm(s){return String(s||"").replace(/[\u2018\u2019\u02BC]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]|--/g,"-").replace(/\*/g,"").replace(/\s+/g," ").trim().toLowerCase();}
function plain(s){return norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function words(s){return s.split(" ").filter(function(w){return /[a-z0-9]/.test(w);}).length;}
// Compares the typed quotation with the transcript, piece by piece around any ellipsis.
function check(p){
 if(!p.got)return {ok:false,msg:""};
 var q=norm(p.quote).replace(/^["']+|["']+$/g,"").trim(),n=words(q);if(!q)return {ok:false,msg:""};
 if(n<5)return {ok:false,msg:"Quote at least five words, so readers can find the place."};
 if(p.got.offline)return p.self?{ok:true,msg:"You compared it yourself."}:{ok:false,msg:"Tick the box once you have compared it with the page."};
 var t=norm(p.got.text),from=0,parts=q.split(/\s*(?:\[\s*(?:\u2026|\.\.\.)\s*\]|\u2026|\.\.\.)\s*/).filter(Boolean);
 for(var i=0;i<parts.length;i++){
  var a=t.indexOf(parts[i],from);
  if(a<0&&/[.,;:!?]$/.test(parts[i])&&i===parts.length-1){parts[i]=parts[i].slice(0,-1);a=t.indexOf(parts[i],from);}
  if(a<0){var w=parts[i].split(" "),k=w.length-1;while(k>0&&t.indexOf(w.slice(0,k).join(" "),from)<0)k--;
   return {ok:false,msg:k?"Not exact yet. It matches as far as \u201C"+w.slice(Math.max(0,k-4),k).join(" ")+"\u201D. Check what comes next: \u201C"+w[k]+"\u201D.":"Not exact yet. The transcript does not have \u201C"+w.slice(0,4).join(" ")+"\u201D in this passage."};}
  from=a+parts[i].length;}
 return {ok:true,msg:"Exact. Every word matches the transcript."+(/unintelligible|inaudible|crosstalk/.test(q)?" It contains a marker, so listen to the recording before you rely on it.":"")};}
function names(s){return plain(s).replace(/[^a-z' -]/g," ").split(/[\s]+/).filter(function(w){return w.length>2&&!/^(the|and|panel|interviewer)$/.test(w);});}
function hasName(c,n){var w=names(n);return w.length>0&&c.indexOf(w[w.length-1])>-1;}
function cited(p){var g=p.got;if(!g)return {};var c=plain(p.cite);
 return {who:hasName(c,g.speaker)||(p.who==="wrong"&&hasName(c,g.interview)),int:hasName(c,g.interview),year:/^\d{4}$/.test(String(g.year).trim())&&c.indexOf(String(g.year).trim())>-1,proj:c.indexOf("oral history of criminology project")>-1,link:c.replace(/\s/g,"").indexOf("/i/"+g.slug+"/#"+g.id)>-1,lic:/by-nc-sa/.test(c)};}
function missing(i){var p=S.p[i],m=[];if(!p.got)return ["Get a passage from the Explorer."];
 if(!check(p).ok)m.push("Make the quotation exact.");if(!p.ctx)m.push("Say whether context changes it.");if(!p.who)m.push("Say whether the speaker seems right.");
 var c=cited(p),n=PARTS.filter(function(x){return !c[x[0]];}).length;if(n)m.push("Complete the citation.");return m;}
function done(i){return !missing(i).length;}
function finished(){return done(0)&&done(1);}
function radios(name,o,v){return Object.keys(o).map(function(k){return '<label class="ohcp-check"><input type="radio" name="'+name+'" value="'+k+'"'+(v===k?" checked":"")+'><span>'+o[k]+'</span></label>';}).join("");}
function ask(name,legend,o,v,fb){return '<fieldset class="ohcp-fieldset"><legend class="ohcp-legend">'+legend+'</legend>'+radios(name,o,v)+'</fieldset><div class="feedback" role="status" id="fb">'+fb+'</div>';}
function f1(){return !S.q1?"":S.q1==="b"?"Yes. Quotation marks keep the words together, in that order. Use straight marks (\"), as the Explorer does not recognise curly ones (\u201C \u201D). On a phone, press and hold the quotation mark key to find them.":"That finds passages with either word, anywhere. Put quotation marks around the phrase.";}
function f2(){return !S.q2?"":S.q2==="c"?"Yes. The three dots in brackets show that words were left out.":S.q2==="a"?"Close, but \u201Cthe details\u201D is not in the transcript. That is a paraphrase, so it can\u2019t go in quotation marks.":"The words left out are not shown. A reader would think she said it that way.";}
function f3(){return !S.q3?"":S.q3==="b"?"Yes. Without a link to the passage, a reader has to hunt through the whole interview.":"That part is there. Look again at what would help a reader find the exact spot.";}
var EX=SITE+"/i/cherylmaxson/#t0024";
function passageStep(i){var p=S.p[i],g=p.got,h='<h1 tabindex="-1">'+(i?"Second":"First")+' passage</h1><p class="ohcp-lede">'+(i?"Now a different one. Choose another person\u2019s interview if you can.":"Find something a criminologist said that you might really quote.")+'</p>'
 +'<h2>1. Find it</h2><p style="margin-top:.5rem"><a class="ohcp-button ohcp-button--outline" target="_blank" rel="noopener" href="'+SITE+'/">Open the Explorer in a new tab</a></p><p style="margin-top:.75rem">Search, open a result, choose \u201CLink to this passage\u201D under it, and copy the address from the top of your browser. Paste it here.</p>'
 +'<label class="ohcp-field" style="margin-top:.75rem"><span>Link to the passage</span><input class="ohcp-input" data-p="url" inputmode="url" autocomplete="off" placeholder="'+SITE+'/i/\u2026/#t0000" value="'+esc(p.url)+'"></label><div class="ohcp-actions"><button class="ohcp-button" type="button" id="get">'+(g?"Get a different passage":"Get the passage")+'</button></div><div class="feedback" role="status" id="gfb"></div>';
 if(!g)return h;
 h+=g.offline?'<div class="ohcp-note"><p>This page could not read the Explorer just now. Keep the passage open in its own tab and compare the words yourself.</p></div><div class="two"><label class="ohcp-field"><span>Whose interview is it?</span><input class="ohcp-input" data-g="interview" autocomplete="off" value="'+esc(g.interview)+'"></label><label class="ohcp-field"><span>Who is speaking?</span><input class="ohcp-input" data-g="speaker" autocomplete="off" value="'+esc(g.speaker)+'"></label></div><label class="ohcp-field" style="margin-top:1rem"><span>Year of the interview</span><input class="ohcp-input" data-g="year" inputmode="numeric" autocomplete="off" value="'+esc(g.year)+'"></label>'
 :'<h2>2. Read it in context</h2><p class="ohcp-meta" style="margin-top:.4rem">'+esc(g.interview)+' interview, '+esc(g.year)+'. Passage '+esc(g.id)+'. <a target="_blank" rel="noopener" href="'+esc(link(g))+'">See it on the full page</a></p><div class="context" tabindex="0" role="region" aria-label="The passage, with what comes before and after">'+(g.before?'<p class="quote dim"><strong>Before.</strong> '+esc(g.before)+'</p>':"")+'<p class="quote"><span class="ohcp-speaker">'+esc(g.speaker)+':</span> '+esc(g.text)+'</p>'+(g.after?'<p class="quote dim"><strong>After.</strong> '+esc(g.after)+'</p>':"")+'</div>'+(g.note?'<p class="ohcp-hint" style="margin-top:.75rem">The Explorer says: '+esc(g.note)+'</p>':"");
 h+='<fieldset class="ohcp-fieldset"><legend class="ohcp-legend">Read what comes before and after. Does the context change what your quotation means?</legend>'+radios("ctx",CTX,p.ctx)+'</fieldset><fieldset class="ohcp-fieldset"><legend class="ohcp-legend">Is the right person named as the speaker?</legend>'+radios("who",WHO,p.who)+'</fieldset><p class="ohcp-hint" id="whohelp"'+(p.who==="wrong"?"":" hidden")+' style="margin-top:.6rem">Good catch. Names are sometimes on the wrong turn. In your citation, name the person you think is speaking. If you want to tell the project, use \u201CReport a problem\u201D under the passage in the Explorer.</p>'
 +'<h2>3. Quote it exactly</h2><label class="ohcp-field" style="margin-top:.75rem"><span>The words you would quote, five or more. Use [\u2026] where you leave words out</span><textarea class="ohcp-input" data-p="quote" maxlength="1500">'+esc(p.quote)+'</textarea></label>'+(g.offline?'<label class="ohcp-check"><input type="checkbox" data-self'+(p.self?" checked":"")+'><span>I compared this with the page, word by word</span></label>':"")+'<div class="feedback" role="status" id="qfb">'+esc(check(p).msg)+'</div>'
 +'<h2>4. Cite it</h2><p style="margin-top:.5rem">Any citation style is fine. The list below ticks off each part as you add it.</p><label class="ohcp-field" style="margin-top:.75rem"><span>Your citation</span><textarea class="ohcp-input" data-p="cite" maxlength="1500">'+esc(p.cite)+'</textarea></label><ul class="parts" id="parts">'+parts(p)+'</ul><div class="feedback" role="status" id="fb">'+left(i)+'</div>';
 return h;}
function parts(p){var c=cited(p);return PARTS.map(function(x){return '<li'+(c[x[0]]?' class="on"':"")+'><strong>'+(c[x[0]]?"Has":"Needs")+'</strong> '+x[1]+'</li>';}).join("");}
function left(i){var m=missing(i);return m.length?"<strong>Still to do:</strong> "+m.join(" "):"<strong>This passage is done.</strong> Go on.";}
function link(g){return SITE+"/i/"+g.slug+"/#"+g.id;}
var V=[
function(){return '<h1 tabindex="-1">Find a passage and cite it exactly</h1><p class="ohcp-lede">You will search interviews with 142 criminologists, find two passages worth quoting, and cite each one so that a reader can go straight to it.</p><div class="two"><div><h2>What you will learn</h2><div class="ohcp-prose"><ul><li>How to search for a phrase instead of loose words.</li><li>How to read around a quotation before you use it.</li><li>How to quote word for word, and cite the exact spot.</li></ul></div></div><div><h2>What you need</h2><div class="ohcp-prose"><ul><li>About 10 minutes. That is an estimate.</li><li>A second tab, for the <a target="_blank" rel="noopener" href="'+SITE+'/">Explorer</a>, the project\u2019s search tool.</li><li>No account and no sound.</li></ul></div></div></div><div class="ohcp-note"><p><strong>You are finished when</strong> two passages each have an exact quotation, two answers about context and speaker, and a complete citation. This page checks the quotation against the transcript for you. Nobody grades what you chose.</p><p>Your answers stay in this browser.'+(st.ok?"":" <strong>This browser is not saving your work, so finish in one sitting and keep this page open.</strong>")+'</p></div>';},
function(){return '<h1 tabindex="-1">Search well</h1><div class="ohcp-prose"><p>The Explorer looks for your words in everything said in the interviews. Two habits help.</p><ul><li><strong>Search for what people say, not what you would call it.</strong> Few people say \u201Cmentorship\u201D out loud. Many say \u201Cmy mentor\u201D or \u201Ctook me under his wing\u201D.</li><li><strong>Try more than one search.</strong> Finding nothing may only mean they used other words.</li></ul></div>'+ask("q1","You want passages where someone says the phrase first job. What do you type?",{a:"first job",b:'"first job", in quotation marks',c:"first OR job"},S.q1,f1());},
function(){return '<h1 tabindex="-1">Quote exactly</h1><div class="ohcp-prose"><p>Quotation marks are a promise that these are the words in the source. If you leave words out, show it with three dots in brackets: [\u2026]. If you change the words, take the quotation marks away.</p></div><p class="quote" style="margin-top:1.25rem"><span class="ohcp-speaker">Cheryl:</span> My dissertation actually looked at the machinations and the development of a large omnibus juvenile justice bill in California.</p><p class="ohcp-meta">Cheryl Maxson, interviewed by Brendan Dooley, 2017</p>'+ask("q2","Which quotation is honest?",{a:"\u201CMy dissertation actually looked at the details of a large omnibus juvenile justice bill\u201D",b:"\u201CMy dissertation actually looked at a large omnibus juvenile justice bill\u201D",c:"\u201CMy dissertation actually looked at [\u2026] a large omnibus juvenile justice bill\u201D"},S.q2,f2());},
function(){return '<h1 tabindex="-1">Cite it</h1><p class="ohcp-lede">A good citation takes the reader to the exact spot, not just to the interview.</p><div class="ohcp-prose"><p>It needs six things: who is speaking, whose interview it is, the year, the project, the link to the passage, and the <strong>licence</strong>, which says how others may reuse the words. When the speaker is the person interviewed, one name does both jobs.</p></div><div class="ohcp-note"><p>Cheryl Maxson, interview, 2017, Oral History of Criminology Project, <span style="overflow-wrap:anywhere">'+EX+'</span>, CC BY-NC-SA 4.0.</p></div>'+ask("q3","What is missing here? \u201CCheryl Maxson, interview, 2017, Oral History of Criminology Project, CC BY-NC-SA 4.0.\u201D",{a:"The year",b:"The link to the passage",c:"The project"},S.q3,f3());},
function(){return passageStep(0);},function(){return passageStep(1);},
function(){var ok=finished(),row=function(t,y,g){return '<li><span>'+t+'</span>'+(y?"<strong>Done</strong>":'<button class="ohcp-button ohcp-button--text" style="min-height:0;padding-block:0" type="button" data-go="'+g+'">Not yet. Go there</button>')+'</li>';};
 return '<h1 tabindex="-1">'+(ok?"You are finished":"Almost finished")+'</h1><p class="ohcp-lede">'+(ok?"Two passages, quoted exactly and cited so that anyone can find them.":"Here is what is left.")+'</p><ul class="checklist">'+row("First passage quoted and cited",done(0),4)+row("Second passage quoted and cited",done(1),5)+'</ul><label class="ohcp-field" style="margin-top:1.75rem"><span>Your name (optional; appears only in your downloads)</span><input class="ohcp-input" data-k="name" autocomplete="off" maxlength="120" value="'+esc(S.name)+'"></label>'+(ok?'<h2>Your certificate</h2><style>'+L.CERT+'</style><div style="margin-top:1rem">'+L.cert(certData())+'</div><div class="ohcp-actions"><button class="ohcp-button" type="button" id="dlc">Download my certificate</button></div><div class="feedback" role="status" id="fbc"></div><p class="ohcp-hint" style="margin-top:.6rem">It is a web page. Open it and print it, or save it as a PDF from the print window.</p>':"")+'<h2>Your record</h2><p style="margin-top:.5rem">Your quotations, answers and citations on one page. If an instructor asks for your work, send this, not the certificate.</p><div class="ohcp-actions"><button class="ohcp-button'+(ok?" ohcp-button--outline":"")+'" type="button" id="dl">'+(ok?"Download my record":"Download a draft")+'</button><button class="ohcp-button ohcp-button--text" type="button" id="clear">Clear my work</button></div><div class="feedback" role="status" id="fb"></div>'+(ok?'<h2>What next?</h2><p style="margin-top:.5rem">Transcripts can be wrong. <a href="unclear-spot.html">Fix an unclear spot</a> shows how to check one against the recording.</p>':"");}
];
function certData(){var w=[S.p[0].got.interview,S.p[1].got.interview];if(w[0]===w[1])w.pop();return {name:S.name,title:MODULE.title,on:S.on,version:MODULE.version,what:"Quoted and cited two passages in the Oral History of Criminology Project, from "+(w.length>1?"the interviews with ":"the interview with ")+L.list(w)+"."};}
function record(){var ok=finished(),g=S.p.filter(function(p){return p.got;});
 return L.recordPage(MODULE.title,'<p><strong>'+(ok?"Finished":"Draft, not finished")+'</strong>'+(S.name?". Name given: "+esc(S.name):"")+'</p><p class="s">OHCP Learn, module version '+MODULE.version+' (test). \u201CFinished\u201D means every required step was done. It does not show who did the work.</p>'+g.map(function(p){var x=p.got;return '<h2>'+esc(x.interview)+' interview, '+esc(x.year)+'</h2><dl><dt>Quotation ('+esc(x.speaker)+')</dt><dd>'+esc(p.quote||"Blank")+'</dd><dt>Compared with the transcript</dt><dd>'+(check(p).ok?(x.offline?"By the person, not by this page":"Exact match"):"Not exact")+'</dd><dt>Context</dt><dd>'+(CTX[p.ctx]||"Not answered")+'</dd><dt>Speaker</dt><dd>'+(WHO[p.who]||"Not answered")+'</dd><dt>Citation</dt><dd>'+esc(p.cite||"Blank")+'</dd></dl><p class="s"><a href="'+esc(link(x))+'">Open the passage</a>'+(x.version?". Transcripts version "+esc(x.version):"")+'.</p>';}).join("")+'<p class="s">Interview passages \u00A9 Oral History of Criminology Project, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.</p>',
 {module:MODULE.id,module_version:MODULE.version,status:ok?"finished":"draft",name:S.name||undefined,passages:g.map(function(p){return {passage:"ohcp:"+p.got.slug+":"+p.got.id,transcript_version:p.got.version||undefined,quote:p.quote,exact:check(p).ok,context:p.ctx,speaker:p.who,citation:p.cite};})});}
function parse(u){var m=String(u).trim().match(/^(?:https?:\/\/)?(?:explorer\.criminologystories\.com|ohcpexplorer\.crimconsortium\.com)\/i\/([a-z0-9-]+)\/?(?:\?[^#]*)?(?:#(t\d{4,}))?$/i);return m?{slug:m[1].toLowerCase(),id:(m[2]||"").toLowerCase()}:null;}
function tell(t){$("#gfb").textContent=t;}
function get(){var i=S.step-4,p=S.p[i],a=parse(p.url),other=S.p[1-i].got;
 if(!a)return tell("That is not a link to a passage. It should start with "+SITE+"/i/");
 if(!a.id)return tell("That link opens the whole interview. Choose \u201CLink to this passage\u201D under the passage, then copy the address again. It should end in # and a number, such as #t0024.");
 if(other&&other.slug===a.slug&&other.id===a.id)return tell("You already used this passage. Choose a different one.");
 tell("Getting the passage\u2026");$("#get").disabled=true;
 var stop=new AbortController(),timer=setTimeout(function(){stop.abort();},12000);
 fetch(SITE+"/i/"+a.slug+"/",{signal:stop.signal}).then(function(r){if(r.status===404)throw "none";if(!r.ok)throw "net";return r.text();}).then(function(h){
  var d=new DOMParser().parseFromString(h,"text/html"),all=[].slice.call(d.querySelectorAll(".turn")),n=all.findIndex(function(t){return t.querySelector("h3")&&t.querySelector("h3").id===a.id;});if(n<0)throw "none";
  var say=function(t){return [].slice.call(t.querySelectorAll("p:not(.tools):not(.note)")).map(function(x){return x.textContent;}).join(" ").replace(/\s+/g," ").trim();},nm=function(t){var x=t.querySelector("h3").cloneNode(true),r=x.querySelector(".role");if(r)r.remove();return x.textContent.trim();};
  var cut=function(t,end){if(!t)return "";var w=say(t).split(" ");return nm(t)+": "+(w.length<=60?w.join(" "):end?"\u2026 "+w.slice(-60).join(" "):w.slice(0,60).join(" ")+" \u2026");};
  var note=all[n].querySelector(".note"),y=(d.querySelector(".meta")||{textContent:""}).textContent.match(/\d{4}/),v=(d.querySelector("footer")||{textContent:""}).textContent.match(/version ([0-9a-f]{7,})/),sec=all[n].closest("section"),y2=sec&&sec.querySelector("h2")&&sec.querySelector("h2").textContent.match(/\((\d{4})\)/);
  return {slug:a.slug,id:a.id,interview:d.querySelector("h1").textContent.trim(),year:y2?y2[1]:y?y[0]:"",speaker:nm(all[n]),text:say(all[n]),before:cut(all[n-1],true),after:cut(all[n+1],false),note:note?note.textContent:"",version:v?v[1]:""};
 }).catch(function(e){return e==="none"?null:{slug:a.slug,id:a.id,offline:true,interview:"",speaker:"",year:"",text:""};}).then(function(g){clearTimeout(timer);
  if(!g){$("#get").disabled=false;return tell("The Explorer has no passage at that address. Copy the link again.");}
  if(S.p[i]!==p)return;var keep=p.url;S.p[i]=Object.assign(blank(),{url:keep,got:g});save();if(S.step===4+i){draw(false);var c=$(".context")||$("[data-g]");if(c)c.focus();}});}
function refresh(){var i=S.step-4;$("#qfb").textContent=check(S.p[i]).msg;$("#parts").innerHTML=parts(S.p[i]);var l=left(i);if($("#fb").innerHTML!==l)$("#fb").innerHTML=l;}
function draw(focus){
 if(finished()&&!S.on){S.on=L.today();save();}
 $("#step").innerHTML=V[S.step]();$("#count").textContent="Step "+(S.step+1)+" of "+STEPS.length+": "+STEPS[S.step];$("#bar").max=STEPS.length;$("#bar").value=S.step+1;
 $("#back").hidden=S.step===0;$("#next").hidden=S.step===STEPS.length-1;$("#next").textContent=S.step?"Next":"Start";$("#home").hidden=S.step!==STEPS.length-1;
 document.title=STEPS[S.step]+" \u00B7 "+MODULE.title+" \u00B7 OHCP Learn";
 if(focus){window.scrollTo(0,0);$("#step h1").focus({preventScroll:true});}}
function go(i){S.step=Math.max(0,Math.min(STEPS.length-1,i));save();draw(true);}
$("#back").onclick=function(){go(S.step-1);};$("#next").onclick=function(){go(S.step+1);};
var root=$("#step");
root.addEventListener("click",function(e){var t=e.target.closest("button");if(!t)return;
 if(t.dataset.go)return go(+t.dataset.go);
 if(t.id==="get")get();
 if(t.id==="dl"){L.give("ohcp-learn-cite-passage"+(finished()?"":"-draft")+".html",record());$("#fb").textContent="Your record was downloaded. Look in your downloads folder.";}
 if(t.id==="dlc"){L.give("ohcp-learn-certificate-cite-passage.html",L.certPage(certData()));$("#fbc").textContent="Your certificate was downloaded. Look in your downloads folder.";}
 if(t.id==="clear")$("#cleardlg").showModal();});
root.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.dataset.p==="url"){e.preventDefault();get();}});
root.addEventListener("input",function(e){var t=e.target,p=S.p[S.step-4];
 if(t.dataset.k){S[t.dataset.k]=t.value;if($("#cn"))$("#cn").textContent=t.value.trim()||"Name not given";}
 else if(t.dataset.p){p[t.dataset.p]=t.value;if(t.dataset.p!=="url")refresh();}
 else if(t.dataset.g){p.got[t.dataset.g]=t.value;refresh();}
 else if("self" in t.dataset){p.self=t.checked;refresh();}
 else if(t.name==="ctx"||t.name==="who"){p[t.name]=t.value;$("#whohelp").hidden=p.who!=="wrong";refresh();}
 else if(/^q[123]$/.test(t.name)){S[t.name]=t.value;$("#fb").textContent=[f1,f2,f3][t.name[1]-1]();}
 save();});
$("#clearyes").onclick=function(){S=fresh();st.clear();$("#cleardlg").close();draw(true);};$("#clearno").onclick=function(){$("#cleardlg").close();};
draw(false);
})();
