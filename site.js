'use strict';
(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
  const en = document.documentElement.lang === 'en';
  const tr = (zh,english) => en ? english : zh;
  const el = (tag,cls='',text='') => {
    const n=document.createElement(tag);
    if(cls) n.className=cls;
    n.textContent=text;
    return n;
  };
  const language=$('.language');
  const peer=language.getAttribute('href');
  const syncLanguage=()=>{
    if(location.hash!=='#top'&&location.hash!=='#main') language.setAttribute('href',peer+location.hash);
  };
  syncLanguage();
  window.addEventListener('hashchange',syncLanguage);
  $('.print')?.addEventListener('click',()=>window.print());
  document.documentElement.classList.add('enhanced');
  if(!$('.catalog'))return;

  // Sample records are fictional and live only in this page.
  const samples={
    xiaohongshu:{
      tabs:tr(['浏览','收藏','点赞'],['Viewed','Saved','Liked']),
      items:[
        [0,'A',tr('城市图书馆的光线','Light in public libraries'),tr('昨天','Yesterday')],
        [0,'B',tr('沿海步道拍摄笔记','Coastal walk photo notes'),tr('一周内 · 日期待核','Past week · date unknown')],
        [1,'B',tr('沿海步道拍摄笔记','Coastal walk photo notes'),tr('拍摄参考','Photo references')],
        [2,'C',tr('雨天的植物园','The garden in the rain'),tr('日期待核','Date unknown')]
      ],
      note:tr('同一篇笔记可以同时出现在浏览和收藏中，日期范围按原记录保留。','The same post can appear under views and saves. Date ranges retain their original precision.')
    },
    bilibili:{
      tabs:tr(['观看','收藏'],['Viewed','Saved']),
      items:[
        [0,'A',tr('三分钟看懂洋流','Ocean currents in three minutes'),'09:12 · 01:17 / 03:00'],
        [0,'A',tr('三分钟看懂洋流','Ocean currents in three minutes'),tr('18:26 · 已看完','18:26 · Finished')],
        [0,'B',tr('水下仪器的回收','Recovering instruments at sea'),'20:03 · 02:35 / 08:20'],
        [1,'A',tr('三分钟看懂洋流','Ocean currents in three minutes'),tr('海洋课程','Oceanography')]
      ],
      note:tr('同一视频有两次观看记录。收藏单独归类。','This video was watched twice. Saving it is a separate action.')
    },
    douyin:{
      tabs:tr(['观看','喜欢','收藏'],['Viewed','Liked','Saved']),
      items:[
        [0,'A',tr('港口日落','Sunset at the harbor'),tr('视频 · 昨天','Video · Yesterday')],
        [0,'B',tr('海边的夜市','A waterfront market'),tr('图文 · 日期待核','Photos · Date unknown')],
        [1,'A',tr('港口日落','Sunset at the harbor'),tr('视频','Video')],
        [2,'B',tr('海边的夜市','A waterfront market'),tr('图文','Photos')]
      ],
      note:tr('观看、喜欢和收藏分别保留。同一作品在不同列表里沿用相同的编号。','The item ID stays the same across lists. Each list represents a distinct action.')
    }
  };
  function buttons(host,labels,choose,label){
    const wrap=el('div','demo-nav');
    wrap.setAttribute('role','group');
    wrap.setAttribute('aria-label',label);
    const all=labels.map((s,i)=>{
      const b=el('button','',s);
      b.type='button';
      b.setAttribute('aria-pressed',String(i===0));
      b.addEventListener('click',()=>{
        all.forEach((node,j)=>node.setAttribute('aria-pressed',String(i===j)));
        choose(i);
      });
      wrap.append(b);
      return b;
    });
    host.append(wrap);
  }
  function list(host) {
    const box=el('div','demo-list');
    box.setAttribute('aria-live','polite');
    host.append(box);
    return rows=>{
      box.replaceChildren();
      if(!rows.length)box.append(el('p','note',tr('没有匹配的记录。','No matching records.')));
      for(const [left,right] of rows){
        const item=el('div','data-line');
        item.append(el('span','',left),el('span','',right));
        box.append(item);
      }
    };
  }
  function platform(host,id){
    const s=samples[id];
    const show=i=>render(s.items.filter(row=>row[0]===i).map(row=>[row[1]+' · '+row[2],row[3]]));
    buttons(host,s.tabs,show,tr('记录类别','Record type'));
    const render=list(host);
    host.append(el('p','note',s.note));
    show(0);
  }
  function chat(host){
    const conversations=tr(['全部会话','观测组','同事'],['All threads','Field team','Colleague']);
    const raw=[
      ['a',1,'06-12 18:12',tr('明早七点出发，带好采样瓶。','We leave at seven. Bring the sampling bottles.')],
      ['b',2,'06-12 18:36',tr('表格的单位已经改好了。','I corrected the units in the table.')],
      ['c',1,'06-12 21:40',tr('明早先去码头取设备。','Pick up the instruments at the pier first.')],
      ['c',1,'06-12 21:40',tr('明早先去码头取设备。','Pick up the instruments at the pier first.')],
      ['d',1,'06-13 06:55',tr('采样瓶已装车。','The sampling bottles are in the van.')],
      ['e',2,'06-13 08:03',tr('[图片]','[Image]')]
    ];
    const rows=[...new Map(raw.map(r=>[r[0],r])).values()];
    const search=el('input');
    search.type='search';
    search.maxLength=50;
    search.autocomplete='off';
    search.placeholder=tr('搜索样例，如“采样瓶”','Try “bottles”');
    search.setAttribute('aria-label',tr('搜索虚构消息','Search fictional messages'));
    let thread=0;
    const update=()=>{
      const q=search.value.toLowerCase().trim();
      const found=rows.filter(r=>(!thread||r[1]===thread)&&r[3].toLowerCase().includes(q));
      render(found.map(r=>[r[3],conversations[r[1]]+' · '+r[2]]));
      note.textContent=tr('跨批次合并 1 条重复消息，当前显示 '+found.length+' 条。','One overlapping record removed. Showing '+found.length+' of '+rows.length+'.');
    };
    buttons(host,conversations,i=>{thread=i;update();},tr('选择会话','Select a thread'));
    host.append(search);
    const render=list(host);
    const note=el('p','note');
    host.append(note);
    search.addEventListener('input',update);
    update();
  }
  function portraits(host){
    const examples=[['018',0,0],['019',1,28],['020',3,17],['023',2,9],['025',1,4]];
    const show=i=>{
      const rows=examples.filter(r=>[true,r[1]===1,r[1]>=2,r[1]===0][i]).sort((a,b)=>b[2]-a[2]);
      render(rows.map(r=>['IMG_'+r[0]+'.JPG',tr(r[1]+' 个检测框 · 占比 '+r[2]+'%',r[1]+' '+(r[1]===1?'box':'boxes')+' · '+r[2]+'% coverage')]));
    };
    buttons(host,tr(['全部','单人候选','合照候选','未检出'],['All','One face','Groups','Unmatched']),show,tr('人像筛选','Portrait filter'));
    const render=list(host);
    host.append(el('p','note',tr('这里演示如何筛选已有的检测结果。原片与人物核对留在本机。','This demo filters sample detections. Original photos and identity checks stay offline.')));
    show(0);
  }
  function pairing(host){
    const files=[['A','HEIC','IMG_01'],['A','MOV','IMG_01'],['B','JPEG','IMG_02'],['C','HEIC','IMG_03'],['C','MOV','IMG_04'],['C','MOV','IMG_05']];
    const names=tr(['已配对','缺少短片','多个候选'],['Paired','Missing clip','Ambiguous']);
    const show=i=>{
      const rows=files.filter(f=>f[1]!=='MOV').map(still=>{
        const clips=files.filter(f=>f[0]===still[0]&&f[1]==='MOV');
        const state=clips.length===1?0:clips.length?2:1;
        return [still[2]+'.'+still[1],state===0?clips[0][2]+'.MOV':names[state],state];
      });
      render(rows.filter(r=>!i||(i===1?r[2]===0:r[2]!==0)));
    };
    buttons(host,tr(['全部','配对成功','待检查'],['All','Matched','Needs review']),show,tr('配对状态','Pair status'));
    const render=list(host);
    host.append(el('p','note',tr('示例只按内容编号配对。多个候选交给人工核对。','This example uses asset IDs only. Ambiguous matches go to review.')));
    show(0);
  }
  function cost(host){
    const grid=el('div','moneygrid');
    host.append(grid);
    const fields=tr(['付款（元）','已退款','分摊回款'],['Paid (CNY)','Refunded','Reimbursed']).map((s,i)=>{
      const label=el('label','',s);
      const input=el('input');
      input.type='number';input.min='0';input.max='99999999.99';input.step='0.01';input.inputMode='decimal';
      input.value=String([260,20,120][i]);input.autocomplete='off';
      label.append(input);grid.append(label);return input;
    });
    const box=el('p','result');
    const value=el('strong');
    box.setAttribute('aria-live','polite');
    box.append(el('span','',tr('本人承担','Personal share')),value);
    host.append(box,el('p','note',tr('只扣除这笔付款对应的已确认退款与回款。','Only include refunds and reimbursements matched to this payment.')));
    const update=()=>{
      const cents=fields.map(x=>Math.round(x.valueAsNumber*100));
      const subtotal=cents[0]-cents[1]-cents[2];
      if(fields.some(x=>!x.validity.valid||x.value===''||!/^[0-9]+([.][0-9]{1,2})?$/.test(x.value))){
        value.textContent=tr('请输入非负金额，最多两位小数。','Use nonnegative amounts with up to two decimals.');
      }else if(subtotal<0){
        value.textContent=tr('退款和回款之和超过付款，请核对。','Credits exceed payment. Check the amounts.');
      }else{
        value.textContent='¥ '+(subtotal/100).toFixed(2);
      }
    };
    fields.forEach(f=>f.addEventListener('input',update));update();
  }
  function grid(host){
    const bits=host.parentElement.dataset.grid;
    const land=(x,y)=>((parseInt(bits[y*45+(x>>2)],16)>>(3-x%4))&1)===1;
    const makeSvg=(tag,attrs)=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      return node;
    };
    const svg=makeSvg('svg',{viewBox:'0 0 180 90',class:'geo',role:'img','aria-label':tr('用几何轮廓近似的世界海陆分布，深色表示陆地','Approximate land and ocean grid. Dark cells represent land.')});
    let d='';
    for(let row=0;row<90;row++){
      let x=0;
      while(x<180){
        if(!land(x,row)){x++;continue;}
        const start=x++;
        while(x<180&&land(x,row))x++;
        d+='M'+start+' '+row+'h'+(x-start)+'v1H'+start+'Z';
      }
    }
    const section=makeSvg('rect',{x:0,y:0,width:180,height:1,fill:'#182731'});
    svg.append(makeSvg('path',{d,fill:'currentColor','shape-rendering':'crispEdges'}),section);
    const row=el('div','geo-bar');
    const slider=el('input');
    slider.type='range';slider.min='0';slider.max='89';slider.value='60';slider.step='1';slider.id='latitude';
    const label=el('label','',tr('纬度','Latitude'));label.htmlFor=slider.id;
    const output=el('output');output.setAttribute('for',slider.id);
    row.append(label,slider,output);
    const result=el('p','geo-output');
    result.setAttribute('aria-live','polite');
    host.append(svg,row,result);
    const update=()=>{
      const y=89-slider.valueAsNumber;
      const lat=89-(2*y);
      let n=0;for(let x=0;x<180;x++)if(land(x,y))n++;
      section.setAttribute('y',String(y));
      output.textContent=Math.abs(lat)+'° '+(lat<0?'S':'N');
      slider.setAttribute('aria-valuetext',output.textContent);
      result.textContent=tr('该纬度有 '+n+' 个陆地格点、'+(180-n)+' 个水域格点。',n+' land cells and '+(180-n)+' water cells at this latitude.');
    };
    slider.addEventListener('input',update);update();
  }
  const build={chat,platform,portraits,pairing,cost,grid};
  const input=$('#query');
  const filters=$$('[data-group]');
  const sections=$$('.group');
  const projects=$$('details.project');
  const textFor=new Map(projects.map(d=>[d,(d.textContent+' '+d.dataset.alias+' '+d.id).toLowerCase()]));
  let active='all';
  const normalize=s=>s.toLowerCase().replace(/\s+/g,'');
  function display(){
    const query=normalize(input.value);
    let count=0;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===active)));
    for(const d of projects){
      const matches=active==='all'||active===d.parentElement.id||(active==='interactive'&&d.dataset.demo);
      d.hidden=!(matches&&normalize(textFor.get(d)).includes(query));
      if(!d.hidden)count++;
    }
    sections.forEach(s=>s.hidden=!$('details:not([hidden])',s));
    $('.empty').hidden=count>0;
    $('#matches').textContent=tr('找到 '+count+' 项。',count+' matches.');
  }
  function fill(d){
    const stage=$('.stage',d);
    if(stage&&!stage.childElementCount&&build[d.dataset.demo])build[d.dataset.demo](stage,d.id);
  }
  function replaceHash(key){
    const url=location.href.split('#')[0]+(key?'#'+key:'');
    if(location.href!==url){
      try{history.replaceState(null,'',url);}catch{}
    }
    language.setAttribute('href',peer+(key?'#'+key:''));
  }
  function change(key){
    active=key;input.value='';display();
    replaceHash(key==='all'?'':key);
    if($('.catalog-body').getBoundingClientRect().top<0)$('.catalog-body').scrollIntoView({block:'start'});
  }
  filters.forEach(b=>b.addEventListener('click',()=>change(b.dataset.group)));
  $('.empty button').addEventListener('click',()=>{change('all');input.focus()});
  input.addEventListener('input',()=>{
    active='all';display();replaceHash('');
    if($('.catalog-body').getBoundingClientRect().top<0)$('.catalog-body').scrollIntoView({block:'start'});
  });
  const lastOpen=new WeakMap();
  projects.forEach(d=>{
    lastOpen.set(d,false);
    const syncActivity=()=>{if(d.open&&!d.hidden&&location.hash!=='#'+d.id)replaceHash(d.id)};
    $('.detail',d).addEventListener('click',syncActivity);
    $('.detail',d).addEventListener('input',syncActivity);
    d.addEventListener('toggle',()=>{
      if(d.open===lastOpen.get(d))return;
      lastOpen.set(d,d.open);
      if(d.open){
        fill(d);
        if(!d.hidden)replaceHash(d.id);
      }else if(location.hash==='#'+d.id){
        replaceHash(active==='all'?'':active);
      }
    });
  });
  function jump(){
    const key=location.hash.slice(1);
    const project=projects.find(d=>d.id===key);
    const category=filters.find(b=>b.dataset.group===key);
    active=category?key:'all';input.value='';display();
    if(project){
      project.open=true;fill(project);
      requestAnimationFrame(()=>project.scrollIntoView({block:'start'}));
    }else if(category){
      requestAnimationFrame(()=>$('.catalog-body').scrollIntoView({block:'start'}));
    }
    syncLanguage();
  }
  window.addEventListener('hashchange',()=>{if(location.hash!=='#top')jump()});
  jump();
})();
