/* Searchable vector PDF export. No external library or network request. */
(function (root) {
  'use strict';
  const W=595.28,H=841.89,M=46,BOTTOM=774;
  const C={ink:'#102c37',muted:'#4b6572',paper:'#ffffff',line:'#d2e1e7',accent:'#b8f07d',pale:'#eef5f8'};
  const regularUpper=[667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611];
  const regularLower=[556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500];
  const boldUpper=[722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611];
  const boldLower=[556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500];
  const punctuation={' ':278,'.':278,',':278,':':278,';':278,'/':278,'-':333,'(':333,')':333,'|':260,'+':584,'&':667,'%':889,'@':1015,'?':556,'!':278,"'":191,'"':355,'_':556,'=':584};
  function clean(s){return String(s??'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2026/g,'...').replace(/\u2192/g,' > ').replace(/\u2197/g,'').replace(/\u2022/g,' / ').normalize('NFC');}
  function width(s,size,bold=false){return [...clean(s)].reduce((sum,c)=>{const n=c.charCodeAt(0);let u;if(n>=65&&n<=90)u=(bold?boldUpper:regularUpper)[n-65];else if(n>=97&&n<=122)u=(bold?boldLower:regularLower)[n-97];else if(n>=48&&n<=57)u=556;else u=punctuation[c]??556;return sum+u;},0)*size/1000;}
  function lines(s,size,maxWidth,bold=false){
    const out=[];
    for(const para of clean(s).split('\n')){
      let line='';
      for(const word of para.split(/\s+/).filter(Boolean)){
        const trial=line?line+' '+word:word;
        if(width(trial,size,bold)<=maxWidth){line=trial;continue;}
        if(line)out.push(line);line='';
        if(width(word,size,bold)<=maxWidth){line=word;continue;}
        for(const letter of word){if(width(line+letter,size,bold)>maxWidth&&line){out.push(line);line='';}line+=letter;}
      }
      if(line||!para)out.push(line);
    }return out;
  }
  function hex(c){return c.match(/[a-f0-9]{2}/gi).map(v=>(parseInt(v,16)/255).toFixed(4)).join(' ');}
  function literal(s){return clean(s).replace(/[^\x20-\x7e\xa0-\xff]/g,'?').replace(/([\\()])/g,'\\$1');}
  function bytes(s){return Uint8Array.from([...s].map(c=>c.charCodeAt(0)&255));}
  class Page{
    constructor(number){this.n=number;this.ops=[];this.links=[];this.maxY=0;this.rect(0,0,W,H,C.paper);}
    rect(x,y,w,h,fill,stroke){this.ops.push(`q ${hex(fill)} rg ${stroke?hex(stroke)+' RG .7 w ':''}${x} ${H-y-h} ${w} ${h} re ${stroke?'B':'f'} Q`);}
    line(x,y,x2,y2){this.ops.push(`q ${hex(C.line)} RG .7 w ${x} ${H-y} m ${x2} ${H-y2} l S Q`);}
    text(x,y,s,size=10,bold=false,fill=C.ink){this.ops.push(`BT /${bold?'F2':'F1'} ${size} Tf ${hex(fill)} rg 1 0 0 1 ${x} ${H-y} Tm (${literal(s)}) Tj ET`);this.maxY=Math.max(this.maxY,y);}
    para(x,y,s,maxWidth=W-2*M,size=10,leading=15,bold=false,fill=C.muted){for(const line of lines(s,size,maxWidth,bold)){this.text(x,y,line,size,bold,fill);y+=leading;}return y;}
    link(x,y,label,url,size=9){this.text(x,y,label,size,true,C.muted);if(/^https:\/\//i.test(url)||/^mailto:/i.test(url))this.links.push({x,y,w:width(label,size,true),url});}
    footer(){this.line(M,798,W-M,798);this.text(M,815,'FALVIAN KEMAL / PORTFOLIO',7,false,C.muted);this.text(W-M-16,815,String(this.n).padStart(2,'0'),8,false,C.muted);}
  }
  const LABELS={
  "degree": "Informatics",
  "specialty": "Networking specialization",
  "summary": "PROFESSIONAL PROFILE",
  "skills": "SKILLS & TOOLS",
  "education": "EDUCATION",
  "projects": "SELECTED PROJECTS",
  "context": "CONTEXT",
  "work": "SCOPE OF WORK",
  "validation": "VALIDATION",
  "learning": "TAKEAWAYS",
  "continue": "CONTINUED",
  "full": "CASE STUDY",
  "availability": "Open to internships in networking, IT infrastructure, NOC, and network security.",
  "scope": "Personal and academic project experience",
  "page": "PAGE",
  "organizations": "ORGANIZATIONS & COMMITTEES",
  "organizationIntro": "Experience in student organizations, team leadership, and event operations.",
  "present": "Ongoing"
};
  function build({profile,projects,skills,copy,organizations=[],certifications=[],lang='en',format='summary',selectedIds}={}){
    if(!profile?.name||!Array.isArray(projects)||!skills||!copy)throw new Error('Portfolio data is required.');
    if(lang!=='en')throw new Error('Unsupported language.');
    if(!['summary','complete'].includes(format))throw new Error('Unsupported PDF format.');
    const chosen=selectedIds===undefined?projects:projects.filter(p=>selectedIds.includes(p.id));
    if(!chosen.length)throw new Error('Select at least one project.');
    const l=LABELS,pages=[];let page;
    function next(label){page=new Page(pages.length+1);pages.push(page);page.text(M,38,'FALVIAN / '+label,8,true,C.muted);return 70;}
    next('NETWORKS / SYSTEMS / SECURITY');
    page.rect(0,0,W,205,C.ink);
    page.text(M,42,'falvian.',24,true,C.accent);
    page.text(M,92,'Muhammad Falvian',28,true,'#f5f7ef');page.text(M,127,'Kemal Pasha',28,true,'#f5f7ef');
    page.text(M,162,l.degree+' / '+profile.university,11,false,'#d6e2cb');
    page.text(M,183,'Semester '+profile.semester+' / '+l.specialty,9,false,'#b5c7a5');
    let y=235;
    const contacts=[];
    if(profile.email)contacts.push({label:profile.email,url:'mailto:'+profile.email});
    if(profile.linkedin)contacts.push({label:'LinkedIn / Falvian Pasha',url:profile.linkedin});
    if(profile.github)contacts.push({label:'GitHub / '+profile.github.split('/').filter(Boolean).at(-1),url:profile.github});
    for(const contact of contacts){page.link(M,y,contact.label,contact.url);y+=17;}y+=18;
    page.text(M,y,l.summary,8,true,C.muted);y+=22;
    y=page.para(M,y,copy.aboutText,W-2*M,10,15);y+=12;
    y=page.para(M,y,l.availability,W-2*M,9,14,true,C.ink);y+=24;
    page.text(M,y,l.education,8,true,C.muted);y+=23;
    page.text(M,y,profile.university,12,true);y+=19;
    y=page.para(M,y,l.degree+' / '+l.specialty+' / '+'Semester '+profile.semester,W-2*M,9,14);y+=25;
    page.text(M,y,l.skills,8,true,C.muted);y+=15;
    for(const s of skills){
      const rows=lines(s.tags.join(' / '),8.5,W-2*M);
      if(y+30+rows.length*13>BOTTOM)y=next(l.skills);
      page.line(M,y,W-M,y);y+=20;page.text(M,y,s.title,10,true);y+=17;
      y=page.para(M,y,s.tags.join(' / '),W-2*M,8.5,13);y+=12;
    }
    if(certifications.length){
      const heading='CERTIFICATIONS';
      const first=certifications[0];
      const firstHeight=40+lines(first.title,11,W-2*M,true).length*15+lines((first.issuer||'')+' / Issued '+(first.issued||first.year||''),8.5,W-2*M).length*13+lines(first.type||'Certificate',8.5,W-2*M).length*13+22;
      if(y+firstHeight>BOTTOM)y=next(heading);
      page.text(M,y,heading,8,true,C.muted);y+=22;
      for(const c of certifications){
        const detail=(c.issuer||'')+' / Issued '+(c.issued||c.year||'');
        const description=format==='complete'?(c.description||''):'';
        const height=lines(c.title,11,W-2*M,true).length*15+lines(detail,8.5,W-2*M).length*13+lines(c.type||'Certificate',8.5,W-2*M).length*13+(description?lines(description,8.5,W-2*M).length*13+6:0)+30;
        if(y+height>BOTTOM)y=next(heading+' / '+l.continue);
        page.line(M,y,W-M,y);y+=18;
        y=page.para(M,y,c.title,W-2*M,11,15,true,C.ink);y+=3;
        y=page.para(M,y,detail,W-2*M,8.5,13);
        y=page.para(M,y,c.type||'Certificate',W-2*M,8.5,13);
        if(description){y+=6;y=page.para(M,y,description,W-2*M,8.5,13);}
        if(String(c.url||'').startsWith('https://')){y+=5;page.link(M,y,'View credential',c.url,8);y+=13;}
        y+=18;
      }
    }
    y=next(format==='summary'?l.projects:l.full+' / 01');
    if(format==='summary'){
      page.text(M,y,l.projects,22,true);y+=23;
      y=page.para(M,y,l.scope,W-2*M,9,14);y+=22;
      for(const p of chosen){
        const t=p.content;
        const titleLines=lines(t.title,13,W-2*M,true);
        const descLines=lines(t.desc,9,W-2*M);
        const tagLines=lines(p.tags.join(' / '),7.5,W-2*M);
        const height=23+titleLines.length*17+descLines.length*13+tagLines.length*11+21;
        if(y+height>BOTTOM)y=next(l.projects+' / '+l.continue);
        page.line(M,y,W-M,y);y+=21;
        y=page.para(M,y,t.title,W-2*M,13,17,true,C.ink);y+=3;
        page.text(M,y,t.status,8,false,C.muted);y+=18;
        y=page.para(M,y,t.desc,W-2*M,9,13);y+=5;
        y=page.para(M,y,p.tags.join(' / '),W-2*M,7.5,11);y+=15;
      }
    }else{
      // The second page doubles as the first case-study page.
      chosen.forEach((p,index)=>{
        if(index>0)y=next(l.full+' / '+String(index+1).padStart(2,'0'));
        const t=p.content;
        y=page.para(M,y,t.title,W-2*M,21,26,true,C.ink);y+=5;
        y=page.para(M,y,t.status+' / '+p.type,W-2*M,8.5,13);y+=18;
        y=page.para(M,y,t.desc,W-2*M,10,15);y+=18;
        if(Array.isArray(t.results)&&t.results.length){
          const gap=12,cell=(W-2*M-gap)/2,rows=Math.ceil(t.results.length/2),height=rows*57;
          if(y+height>BOTTOM)y=next(l.full+' / '+l.continue);
          t.results.forEach(([value,label],i)=>{
            const x=M+(i%2)*(cell+gap),top=y+Math.floor(i/2)*57;
            page.rect(x,top,cell,48,C.pale);
            page.text(x+12,top+22,value,14,true,C.ink);
            page.text(x+12,top+38,label,7.5,false,C.muted);
          });y+=height+10;
        }
        for(const [label,body] of [[l.context,t.context],[l.work,t.work],[l.validation,t.validation],[l.learning,t.learning]]){
          const entries=Array.isArray(body)?body:[body];
          const estimate=27+entries.reduce((n,s)=>n+lines(s,9,W-2*M-12).length*14+7,0);
          if(y+Math.min(estimate,120)>BOTTOM)y=next(l.full+' / '+l.continue);
          page.line(M,y,W-M,y);y+=21;page.text(M,y,label,8,true,C.muted);y+=20;
          for(const entry of entries){
            const wrapped=lines(entry,9,W-2*M-(Array.isArray(body)?13:0));
            for(let i=0;i<wrapped.length;i++){
              if(y+14>BOTTOM)y=next(l.full+' / '+l.continue);
              if(Array.isArray(body)&&i===0)page.text(M,y,'-',9,false,C.muted);
              page.text(M+(Array.isArray(body)?13:0),y,wrapped[i],9,false,C.muted);y+=14;
            }y+=7;
          }y+=8;
        }
        const tail=lines(t.note,7.5,W-2*M).length*11+18;
        if(y+tail>BOTTOM)y=next(l.full+' / '+l.continue);
        y=page.para(M,y,t.note,W-2*M,7.5,11);y+=13;
        if(p.repository)page.link(M,y,'GitHub / '+p.repository.split('/').at(-1),p.repository,8);
      });
    }
    if(organizations.length){
      y=next(l.organizations);
      page.text(M,y,l.organizations,18,true);y+=25;
      y=page.para(M,y,l.organizationIntro,W-2*M,9,14);y+=18;
      for(const o of organizations){
        const t=o;
        const points=format==='summary'?t.points.slice(0,1):t.points;
        const titleWidth=W-2*M-145;
        const titleRows=lines(o.name,10,titleWidth,true);
        const roleRows=lines(t.role,9,W-2*M,true);
        const estimate=Math.max(titleRows.length*14,o.ongoing?36:24)+roleRows.length*13+points.reduce((n,s)=>n+lines(s,8.5,W-2*M-12).length*12+3,0)+35;
        if(y+Math.min(estimate,BOTTOM-92)>BOTTOM)y=next(l.organizations+' / '+l.continue);
        page.line(M,y,W-M,y);y+=19;
        const top=y;
        y=page.para(M,y,o.name,titleWidth,10,14,true,C.ink);
        page.text(W-M-132,top,o.period,8,false,C.muted);
        page.text(W-M-132,top+14,o.location,8,false,C.muted);
        if(o.ongoing)page.text(W-M-132,top+28,l.present,7.5,true,C.ink);
        y=Math.max(y,top+(o.ongoing?36:24));
        y=page.para(M,y,t.role,W-2*M,9,13,true,C.ink);y+=5;
        for(const point of points){
          const wrapped=lines(point,8.5,W-2*M-12);
          for(let i=0;i<wrapped.length;i++){
            if(y+12>BOTTOM)y=next(l.organizations+' / '+l.continue);
            if(i===0)page.text(M,y,'-',8.5,false,C.muted);
            page.text(M+12,y,wrapped[i],8.5,false,C.muted);y+=12;
          }y+=3;
        }y+=11;
      }
    }
    const bounds=pages.map(p=>p.maxY);
    if(bounds.some(v=>v>BOTTOM))throw new Error('PDF content exceeds safe page bounds.');
    const objects=[];const add=s=>(objects.push(s),objects.length);
    const catalog=add(''),tree=add('');
    const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids=[];
    for(const p of pages){
      p.footer();const stream=p.ops.join('\n');
      const content=add(`<< /Length ${bytes(stream).length} >>\nstream\n${stream}\nendstream`);
      const annotations=p.links.map(a=>add(`<< /Type /Annot /Subtype /Link /Rect [${a.x} ${H-a.y-3} ${a.x+a.w} ${H-a.y+11}] /Border [0 0 0] /A << /S /URI /URI (${literal(a.url)}) >> >>`));
      kids.push(add(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R ${annotations.length?'/Annots ['+annotations.map(n=>n+' 0 R').join(' ')+']':''} >>`));
    }
    objects[catalog-1]=`<< /Type /Catalog /Pages ${tree} 0 R /Lang (en-US) >>`;
    objects[tree-1]=`<< /Type /Pages /Kids [${kids.map(n=>n+' 0 R').join(' ')}] /Count ${kids.length} >>`;
    const info=add(`<< /Title (Portfolio - ${literal(profile.name)}) /Author (${literal(profile.name)}) /Subject (Networking, infrastructure and security) /Creator (Falvian Portfolio) >>`);
    let document='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const offsets=[0];
    objects.forEach((o,i)=>{offsets.push(bytes(document).length);document+=`${i+1} 0 obj\n${o}\nendobj\n`;});
    const start=bytes(document).length;
    document+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
    for(const offset of offsets.slice(1))document+=String(offset).padStart(10,'0')+' 00000 n \n';
    document+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${start}\n%%EOF\n`;
    return {bytes:bytes(document),pages:pages.length,projectIds:chosen.map(p=>p.id),contentBounds:bounds,filename:`Portfolio_Falvian_Kemal_EN_${format}.pdf`};
  }
  function download(options){
    const result=build(options),url=URL.createObjectURL(new Blob([result.bytes],{type:'application/pdf'}));
    const a=document.createElement('a');a.href=url;a.download=result.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return result;
  }
  root.PortfolioPDF={build,download};
})(globalThis);
