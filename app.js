/* 명함을 앱처럼. 원래 내용은 그대로 두고 한 화면씩만 보여줌 */
(function(){
const B=document.body,$=s=>document.querySelector(s),KT='https://open.kakao.com/o/s9xdq01i';
const mk=(t,a,h)=>{const e=document.createElement(t);for(const k in a||{})e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>',P=d=>S('<path d="'+d+'"/>');
const own=id=>{const i=$('#'+id+' .ic');return i?S(i.innerHTML):P('M5 5h14v14H5z')};
const I={home:P('M4 11l8-7 8 7v9h-5v-6H9v6H4z'),umb:P('M12 3v2M3 13a9 8 0 0 1 18 0zM12 13v5a2.500 2.500 0 0 1-5 0'),find:S('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>'),back:P('M15 5l-7 7 7 7'),menu:P('M4 7h16M4 12h16M4 17h16'),
horn:P('M4 10v4h3l9 5V5l-9 5zM19 9.500a4 4 0 0 1 0 5'),news:P('M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4'),calc:P('M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1'),pig:P('M4 12a6 5 0 0 1 6-5h4l3-2v3.500c1 .7 1.600 1.500 2 2.500h1.500v4H19a6 6 0 0 1-2 2v2h-3v-1.500h-4V19H7v-2.500A5 5 0 0 1 4 12zM15.500 11h.1'),
baby:S('<circle cx="12" cy="8" r="4.500"/><path d="M10.300 8h.1M13.600 8h.1M10.500 10c1 .8 2 .8 3 0M5 20a7 6 0 0 1 14 0z"/>'),car:S('<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="7.500" cy="16.500" r="1.700"/><circle cx="16.500" cy="16.500" r="1.700"/>'),crown:P('M4 18h16M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z'),house:P('M4 11l8-7 8 7v9H4zM12 17s-3-1.800-3-4a1.600 1.600 0 0 1 3-.8 1.600 1.600 0 0 1 3 .8c0 2.200-3 4-3 4z'),
look:S('<path d="M5 3h9l3 3v4M5 3v18h6"/><circle cx="15" cy="15" r="3.500"/><path d="M17.600 17.600L21 21M8 8h6M8 12h3"/>'),phone:P('M7 3h10v18H7zM10.500 18h3M9.500 10l2 2 3.500-4'),chat:P('M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5'),sign:P('M5 3h11v18H5zM8 8h5M8 12h5M8 16l1.500 1.500L13 14'),star:P('M12 3l1.800 6.200L20 11l-6.200 1.800L12 19l-1.800-6.200L4 11l6.200-1.800zM19 17v4M17 19h4'),book:P('M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14'),me:S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>'),won:own('money'),doc:own('claim')};
const det=(sec,re)=>[...document.querySelectorAll('#'+sec+' details:not(.sec)')].find(d=>re.test(d.querySelector('summary').textContent));
/* [이름, 묶음, 그림, 갈 곳, 한 줄 설명, 찾는 말, 첫 화면에 둘지] 갈 곳: 화면 이름 / 함수(그 화면 안의 칸) / 주소 */
const A=[
['추천 보험','ins',own('pick'),'pick','제 가족에게도 권하고 싶은 보험','추천 밸런스핏 리바운드 더블플랜 원더풀 종신',1],
['종신 보험','ins',I.house,'whole','살아서도 쓰는 종신보험','종신 사망 연금전환 상속 생활비',1],
['연금 계산기','money',I.calc,'calc','내 연금, 매달 얼마인지 바로 계산','연금 노후 계산 원더라이프 적금',1],
['함께 일해요','more',own('join'),'join','설계사 되는 방법','설계사 입사 취업 교육 지원금 일 채용',1],
['ONE더라이프 연금','money',I.pig,()=>$('#oneyk'),'20년간 해마다 7%씩, 그 뒤로 5%씩','연금 노후 원더라이프 적금 7%',1],
['보험 신문고','news',I.horn,'horn','곧 바뀌는 것 먼저 알려드려요','소식 뉴스 개정 변경 신문',1],
['오늘의 소식','news',I.news,'today','내 돈에 영향을 주는 소식','뉴스 코스피 환율 주식 시장 오늘',1],
['상황별 종신','ins',own('fit'),'fit','부모님 · 가장 · 큰 병','종신 납입면제 가장 부모님',0],
['암·뇌·심장','ins',own('life'),'life','꼭 필요한 보장만 쉽게','암 뇌 심장 진단비 주요치료비 건강 생명보험 항암',1],
['실손·자동차','ins',own('nonlife'),'nonlife','실손 · 운전자 · 화재 · 펫','실손 실비 자동차 운전자 화재 펫 강아지 고양이 유병자 손해보험',1],
['태아·어린이','ins',I.baby,()=>det('nonlife',/태아보험/),'아이를 위한 첫 선물','태아 어린이 아기 애기 임신 출산 자녀 아이',1],
['간병·치매','ins',own('care'),'care','부모님과 나를 위한 준비','간병 치매 요양 레켐비 부모님 간병인',1],
['변액 보험','ins',own('variable'),'variable','펀드 32가지까지 한눈에','변액 펀드 투자 연금 레벨업',1],
['가입 전 준비','ins',own('check'),'check','5분이면 충분해요','고지의무 병원기록 보험나이 상령일 갱신 가입 해지',1],
['ISA·IRP','money',I.won,'money','나는 뭐부터 하면 될까요?','isa irp 세금 절세 연금 노후 통장',1],
['직장인 세금','money',own('taxtip'),'taxtip','월별 달력 · 연말정산','세금 연말정산 의료비 공제 직장인',1],
['사장님 세금','money',own('biztax'),'biztax','월별 달력 · 부가세 · 종소세','세금 부가세 종합소득세 법인세 사업자 사장님 대표 법인차',1],
['퇴직 가이드','money',own('retire'),'retire','퇴직 전부터 연금까지 순서대로','퇴직 퇴직금 실업급여 건강보험 연금 노후',1],
['VIP 경영인','money',I.crown,'ceo','상속과 세금 이야기','상속 상속세 법인 대표 경영인 vip 증여',0],
['보험금 청구','claim',own('claim'),'claim','청구 방법과 서류','청구 보험금 병원비 서류 영수증 실비 실손',1],
['놓친 보험금','claim',I.look,()=>$('#missed'),'해당되는 것만 톡톡 체크','놓친 보험금 청구 숨은 환급',1],
['실손24','claim',I.phone,()=>$('#s24'),'서류 없이 실비 청구','실손 실비 청구 병원비 실손24',0],
['카톡 청구','claim',I.chat,()=>det('claim',/카톡으로/),'앱 없이 카카오톡에서','카톡 카카오톡 청구 병원비',0],
['가족이 떠났을 때','claim',own('family'),'family','기한별로 챙길 일','사망 상속 상속포기 사망신고 장례',0],
['헬스케어','more',own('health'),'health','병원 예약부터 간병인까지','헬스케어 건강 병원예약 명의 간병인 상담 검진 유전자',1],
['금융교육','more',I.book,()=>$('#edu'),'내 나이에 맞는 무료 강의','교육 강의 신용 대출 공부',0],
['박상희 FC 소개','more',I.me,'me','보험예술가의 인사 영상','박상희 소개 영상 설계사',0],
['카톡 상담','more',I.chat,KT,'편하게 물어보세요','상담 카톡 문의 전화 질문',0],
['가입설계동의','more',I.sign,$('.heart.star')?.href,'신한라이프로 연결','동의 설계 가입설계동의',0],
['2027 행복 운세','more',I.star,$('.heart.luck')?.href,'신한라이프에서 무료로 보기','운세 사주 2027',0]
].filter(a=>a[3]&&(typeof a[3]!='function'||a[3]()));
const G={ins:['보험','어떤 보험이 궁금하세요?'],money:['세금·연금','돈이 되는 이야기'],claim:['청구','보험금, 놓치지 마세요'],more:['더보기','더보기']};

/* 화면 나누기 */
const V={},put=(v,e)=>{if(e)(V[v]=V[v]||[]).push(e)},T={calc:'연금 계산기',horn:'보험 신문고',pen:'이번 달 연금',me:'박상희 FC',today:'오늘의 소식'};
document.querySelectorAll('.app>section[id]').forEach(s=>{put(s.id,s);
  const d=s.querySelector('details.sec');if(!d)return;
  const h=d.querySelector('h2').cloneNode(true),em=h.querySelector('em'),ld=d.querySelector('summary .lead');T[s.id]=(em&&s.id!='ceo'?em:h).textContent.replace(/^VIP/,'VIP ').trim();
  const n=mk('div',{class:d.className,open:''});n.append(...[...d.childNodes].filter(x=>x.nodeName!='SUMMARY'));if(ld)n.prepend(mk('p',{class:'lead1'},ld.innerHTML));d.replaceWith(n)});
T.money='ISA · IRP · 연금';T.life='암 · 뇌 · 심장';T.nonlife='실손 · 자동차 · 아이';T.ceo='VIP 경영인';T.whole='종신보험';T.check='가입 전 준비';T.join='함께 일해요';T.pick='추천 보험';T.fit='상황별 종신보험';
document.querySelectorAll('.app>.grp,.app>footer').forEach(e=>e.classList.add('off'));
const head=$('#top');put('pen',$('.pen'));put('horn',$('.hornw'));put('me',$('.split'));put('me',$('.wait-no'));put('me',$('.plz'));put('home',$('.xmas'));put('home',$('.snow'));
const pen=$('.pen'),tx=(e,s)=>{const x=e&&e.querySelector(s);return x?x.innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,''):''};
const tile=(a,big)=>{const url=typeof a[3]=='string'&&/[/:]/.test(a[3]);const e=mk(url?'a':'button',url?{class:'ap','data-g':a[1],href:a[3],...(/^https/.test(a[3])?{target:'_blank',rel:'noopener'}:{})}:{class:'ap','data-g':a[1],type:'button'},'<i>'+a[2]+'</i>'+(big?'<span><b>'+a[0]+'</b>'+a[4]+'</span>':'<span>'+a[0]+'</span>'));
  if(!url)e.onclick=()=>{last=a;const g=!big&&cur=='home'&&!B.classList.contains('find')&&step('m-'+(G[a[1]]?a[1]:'more'));typeof a[3]=='function'?goTo(a[3]()):show(a[3]);if(g)pos[g]=0};return e};
const home=mk('div',{id:'home'},''
 +'<div id="q" role="search">'+I.find+'<input type="search" enterkeyhint="search" autocomplete="off" placeholder="무엇이 궁금하세요?" aria-label="명함에서 찾기"><button type="button" hidden>지우기</button></div><div id="chips"></div>'
 +'<div class="apps"></div><div id="res" aria-live="polite"></div>');
($('.xmas')||head.firstChild).after(home);put('home',home);
const apps=home.querySelector('.apps');/* 첫 화면 아이콘 순서. 한 줄에 네 개, 줄마다 색이 다름. 헬스케어는 두 번 나옴 */
const ROW=['추천 보험','가입 전 준비','보험금 청구','VIP 경영인','종신 보험','변액 보험','ONE더라이프 연금','헬스케어','암·뇌·심장','실손·자동차','태아·어린이','간병·치매','퇴직 가이드','ISA·IRP','직장인 세금','사장님 세금','헬스케어','연금 계산기','놓친 보험금','함께 일해요'];
A.forEach(a=>{a.e=tile(a);a[6]=ROW.includes(a[0]);if(!a[6])a.e.classList.add('off')});
ROW.forEach((n,i)=>{const a=A.find(a=>a[0]==n);if(!a)return;const again=ROW.lastIndexOf(n)!=i,e=again?tile(a):a.e;if(again)e.classList.add('again');e.dataset.r=(i>>2)+1;if(i==6){e.lastChild.textContent='ONE더라이프';/* 1월 추천: 2월 1일이 되면 저절로 사라짐 */if(Date.now()<Date.parse('2027-02-01T00:00+09:00')){e.classList.add('hot');e.firstChild.append(mk('u',{},'1월 추천'))}}if(i==3)e.classList.add('vip');if(i==16)e.classList.add('beat');apps.append(e)});
A.forEach(a=>{if(!a[6])apps.append(a.e)});
/* 첫 화면 맨 위: 소개와 버튼 세 개. 원래 칸을 옮겨 오고, 소개 화면에는 같은 내용을 남김 */
const info=$('.split .info');info.after(info.cloneNode(true));home.prepend(info);
const who=mk('button',{type:'button',class:'who','aria-label':'인사 영상 보기'},'<img src="magic.jpg" alt=""><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></i>');who.onclick=()=>show('me');info.prepend(who);
/* 첫 화면 소식 두 칸: 신문고와 오늘의 소식이 제목·요약째 번갈아 바뀜. 본문에서 그때그때 읽고, 누르면 그 소식이 열림 */
const nw=mk('div',{id:'nw'});info.after(nw);
const nws=[['보험 신문고',I.horn,'.hornw details','summary strong','em'],['오늘의 소식',I.news,'#today .card','h3','.tag']].map(([t,ic,q,hq,tq],i)=>{const b=mk('button',{type:'button',class:i?'paper':'alarm'},'<span>'+ic+t+'<i></i></span><div><em></em><b></b><p></p></div>'),d=b.lastChild;nw.append(b);let n=0,now;b.onclick=()=>goTo(now);
  const clean=e=>e?e.innerHTML.replace(/<small>.*?<\/small>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').replace(/ ([.,!?)])/g,'$1').trim():'';
  return()=>{const L=[...document.querySelectorAll(q)].filter(e=>!e.closest('[hidden],#hornnews'));if(!L.length)return b.remove();now=L[n%L.length];b.querySelector('i').textContent=n%L.length+1+' / '+L.length;n++;
    d.children[0].textContent=clean(now.querySelector(tq));d.children[1].innerHTML=clean(now.querySelector(hq));d.children[2].innerHTML=clean([...now.children].find(x=>x.tagName=='P'));b.classList.remove('sm');d.style.animation='none';if(d.getBoundingClientRect().bottom>b.getBoundingClientRect().bottom-8)b.classList.add('sm');d.style.animation=''}});
nws.forEach(f=>f());if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let k=0;setInterval(()=>{if(cur=='home'&&!document.hidden&&!B.classList.contains('find'))nws[k++%2]()},4000)}
const menu=mk('div',{id:'menu'});head.after(menu);for(const g in G){T['m-'+g]=G[g][1];put('m-'+g,menu)}
const calc=mk('iframe',{id:'calc',title:'연금 계산기',allow:'web-share; clipboard-write'});menu.after(calc);put('calc',calc);
calc.onload=()=>{try{calc.contentDocument.querySelectorAll('a[href^=http]').forEach(a=>{a.target='_blank';a.rel='noopener'})}catch(e){}};
const bar=mk('div',{id:'bar'},'<button type="button" aria-label="뒤로">'+I.back+'뒤로</button><b role="heading" aria-level="1"></b><button type="button" aria-label="찾기">'+I.find+'</button>');B.prepend(bar);
const tabs=mk('nav',{id:'tabs','aria-label':'메뉴'});B.append(tabs);const bk=mk('button',{type:'button',class:'bk'},I.back+'뒤로');bk.onclick=()=>back();tabs.append(bk);
[['home','홈',I.home],['m-ins','보험',I.umb],['m-money','세금·연금',I.won],['m-claim','청구',I.doc],['m-more','더보기',I.menu]].forEach(t=>{const b=mk('button',{type:'button','data-t':t[0]},t[2]+t[1]);b.onclick=()=>{if(t[0]=='home')clear();show(t[0])};tabs.append(b)});

/* 화면 옮기기. 핸드폰 뒤로 가기도 됨 */
let cur='home',trail=[],last;const pos={},all=new Set(Object.values(V).flat());
function draw(v,y){if(!V[v])v='home';cur=v;B.dataset.v=v;const on=new Set(V[v]);all.forEach(e=>e.classList.toggle('off',!on.has(e)));
  head.classList.toggle('off',![...on].some(e=>head.contains(e)));bar.classList.toggle('off',v=='home');bk.classList.toggle('off',v=='home');if(v=='calc'&&!calc.getAttribute('src'))calc.src='pension/';bar.children[1].textContent=T[v]||'';
  let g=v=='home'?'home':v;if(v[1]=='-'){menu.replaceChildren(...A.filter(a=>a[1]==v.slice(2)||v=='m-more'&&a[1]=='news').map(a=>tile(a,1)))}else if(v!='home'){const a=A.find(a=>a[3]==v);g=a&&G[a[1]]?'m-'+a[1]:v=='pen'||v=='calc'?'m-money':v=='me'?'m-more':'home'}
  for(const b of tabs.children)b.dataset.t==g?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  scrollTo({top:y||0,behavior:'instant'});
  if(v[1]=='-'){const t=last&&[...menu.children].find(e=>e.querySelector('b').textContent==last[0]);if(t)t.scrollIntoView({block:'nearest',behavior:'instant'})}}
/* 첫 화면 아이콘으로 들어가면 그 묶음 목록을 사이에 끼워, 뒤로 가면 목록이 나오게 함 */
function step(g){pos.home=scrollY;trail.push('home');try{history.pushState({v:g,tr:trail},'','#'+g)}catch(e){}return cur=g}
function show(v,el){if(v==cur&&!el)return scrollTo({top:0,behavior:'smooth'});if(v!=cur){pos[cur]=scrollY;trail.push(cur);try{history.pushState({v,tr:trail},'','#'+v)}catch(e){}V[v].forEach(e=>e.querySelectorAll('details[open]').forEach(d=>d.open=false));draw(v)}if(el)light(el)}
function light(el){for(let e=el;e;e=e.parentElement)if(e.tagName=='DETAILS')e.open=true;
  const to=()=>scrollTo({top:scrollY+el.getBoundingClientRect().top-(68),behavior:'instant'});to();setTimeout(to,60);el.classList.remove('here');void el.offsetWidth;el.classList.add('here');setTimeout(()=>el.classList.remove('here'),2700)}
function goTo(el){if(!el)return;const v=Object.keys(V).find(k=>k!='home'&&k[1]!='-'&&V[k].some(e=>e.contains(el)));if(!v)return;/* 같은 화면 안에서 옮겨 갈 때도 뒤로 누르면 보던 자리로 */if(v==cur){pos[v]=scrollY;try{history.replaceState({...history.state,y:scrollY},'');trail.push(v);history.pushState({v,tr:trail},'','#'+v)}catch(e){}}show(v,V[v].includes(el)?null:el)}
try{history.scrollRestoration='manual';if(!history.state||!history.state.tr)history.replaceState({v:'home',tr:[]},'',location.href)}catch(e){}
addEventListener('popstate',e=>{const s=e.state&&e.state.tr?e.state:{v:'home',tr:[]};trail=[...s.tr];if(s.v!=cur)pos[cur]=scrollY;draw(s.v,s.y!=null&&s.v==cur?s.y:pos[s.v])});
/* 브라우저 기록이 막힌 곳(카톡 안 등)에서도 뒤로 가기가 되게, 잠깐 기다려 안 바뀌면 직접 옮김 */
function back(){const was=cur,to=trail[trail.length-1]||'home';if(was=='home')return;let ok=0;const f=()=>{ok=1};addEventListener('popstate',f,{once:true});
  if(trail.length)try{history.back()}catch(e){}
  setTimeout(()=>{removeEventListener('popstate',f);if(ok||cur!=was)return;trail.pop();draw(to,pos[to]);try{history.replaceState({v:to,tr:trail},'','#'+to)}catch(e){}},trail.length?250:0)}
bar.children[0].onclick=back;
bar.children[2].onclick=()=>{show('home');clear();inp.focus()};
document.addEventListener('click',e=>{const p=e.target.closest('a[href^="pension/"]');if(p){e.preventDefault();e.stopImmediatePropagation();return show('calc')}const a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(t&&t!=head){e.preventDefault();e.stopImmediatePropagation();goTo(t)}},true);

/* 바깥 사이트는 새 창으로. 앱 화면은 뒤에 그대로 남음 */
document.querySelectorAll('a[href^="http"]:not([target])').forEach(a=>{a.target='_blank';a.rel='noopener'});

/* 찾기 */
const inp=$('#q input'),xb=$('#q button'),res=$('#res'),n=s=>s.toLowerCase().replace(/[\s·,.()]/g,'');
const SYN={실비:'실손',애기:'태아',아기:'태아',임산부:'태아',아이:'어린이',강아지:'펫',고양이:'펫',적금:'연금',노후:'연금',월급:'직장인',사업자:'사장님',돌아가:'사망',원더라이프:'one더라이프',리바운드:'re바운드',약관:'약관',전화:'상담','4대보험':'국민연금'};
['연금','실손','암','종신','태아','세금','간병','청구'].forEach(w=>{const b=mk('button',{type:'button'},w);b.onclick=()=>{inp.value=w;find()};$('#chips').append(b)});
let X;
function text(el,skip){let o='';const w=document.createTreeWalker(el,5,{acceptNode:x=>x.nodeType==1?(x!=el&&(x.matches('style,script,svg,summary')||skip&&x.matches('details'))?2:3):1});while(w.nextNode())o+=w.currentNode.data+' ';return o.replace(/\s+/g,' ').trim()}
function index(){X=[];for(const v in V){if(v=='home'||v[1]=='-'||v=='me'||v=='calc')continue;V[v].forEach(r=>{
  r.querySelectorAll('details').forEach(d=>{const s=d.querySelector('summary'),h=s.querySelector('h3,strong,b')||s;X.push({v,el:d,t:h.textContent.trim().replace(/\s+/g,' '),s:text(s),b:text(d,1)})});
  r.querySelectorAll('.news .card').forEach(c=>X.push({v,el:c,t:c.querySelector('h3').textContent,s:'',b:text(c)}));
  if(v=='pen')X.push({v,el:r,t:tx(r,'h2'),s:'연금 원더라이프',b:text(r)})});}
  A.forEach(a=>{if(typeof a[3]=='function'){const e=a[3](),x=X.find(x=>x.el==e);if(x){x.a=a;if(!n(x.t).includes(n(a[0])))x.t=a[0]+' · '+x.t}}});
  X.forEach(x=>{x.nt=n(x.t);x.ns=n(x.s);x.nb=n(x.b)})}
const re=w=>new RegExp([...w].map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s*'),'i');
const hi=(s,ws)=>{for(const w of ws){const m=s.match(re(w));if(m)return esc(s.slice(0,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(s.slice(m.index+m[0].length))}return esc(s)};
let many=0;
function find(more){const raw=inp.value.trim(),on=!!raw;xb.hidden=!on;B.classList.toggle('find',on);if(!more)many=6;
  if(!on){A.forEach(a=>{a.e.classList.remove('lit');a.e.classList.toggle('off',!a[6]);a.e.style.order=''});res.textContent='';return}
  if(!X)index();
  const ws=raw.split(/\s+/).map(n).filter(Boolean),alt=ws.map(w=>{const k=Object.keys(SYN).find(k=>w.includes(k));return k?[w,n(SYN[k])]:[w]}),hit=s=>alt.every(a=>a.some(w=>s.includes(w)));
  const r=X.map(x=>({x,p:hit(x.nt)?(x.a?5:4):hit(x.nt+x.ns)?3:hit(x.nt+x.ns+x.nb)?1:0})).filter(o=>o.p).sort((a,b)=>b.p-a.p);
  const al2=alt.length>1?alt.filter(a=>a[0]!='보험'):alt;let lit=0;A.forEach(a=>{a.on=(s=>al2.every(a=>a.some(w=>s.includes(w))))(n(a[0]+' '+a[4]+' '+a[5]));if(a.on)lit++});
  if(!lit)A.forEach(a=>{const v=typeof a[3]=='string'?a[3]:'';if(r.slice(0,6).some(o=>o.x.v==v)){a.on=1;lit++}});
  let dim=Math.max(0,8-lit);if(lit>8)dim=(4-lit%4)%4;
  A.forEach(a=>{a.e.classList.toggle('lit',!!a.on);a.e.style.order=a.on?0:1;a.e.classList.toggle('off',!a.on&&!(a[6]&&dim-->0))});
  const fl=alt.flat();
  res.innerHTML=r.length?'<p>찾은 내용 <b style="display:inline;color:#ffd166">'+r.length+'개</b></p>':lit?'':'<p>"'+esc(raw)+'"은 아직 없어요. 저에게 바로 물어보세요.</p><a href="'+KT+'">카카오톡으로 물어보기</a>';
  r.slice(0,many).forEach(o=>{const x=o.x,b=mk('button',{type:'button'});let sn='';const src=o.p==1?x.b:(x.s.replace(x.t,'').trim()||x.b);let m=null;for(const w of fl){m=src.match(re(w));if(m)break}
    const i=m?Math.max(0,m.index-18):0;sn=(i?'…':'')+src.slice(i,i+58)+(src.length>i+58?'…':'');
    b.innerHTML='<em>'+esc(T[x.v]||'')+'</em><b>'+hi(x.t,fl)+'</b><span>'+hi(sn,fl)+'</span>';b.onclick=()=>show(x.v,x.el);res.append(b)});
  if(r.length>many){const b=mk('button',{type:'button',class:'more'},(r.length-many)+'개 더 보기');b.onclick=()=>{many=99;find(1)};res.append(b)}}
function clear(){inp.value='';find()}
inp.oninput=()=>find();inp.onfocus=()=>{X=0;B.classList.add('typing');$('#chips').before($('#q'))};inp.onblur=()=>setTimeout(()=>B.classList.remove('typing'),150);
inp.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){inp.blur()}if(e.key=='Escape')clear()};xb.onclick=()=>{clear();inp.focus()};
const h0=decodeURIComponent(location.hash.slice(1)),st=history.state;
if(st&&st.tr&&V[st.v]){trail=[...st.tr];draw(st.v)}else{draw('home');if(V[h0])show(h0);else{const t=h0&&document.getElementById(h0);if(t)goTo(t)}}
B.style.visibility='';
})();
