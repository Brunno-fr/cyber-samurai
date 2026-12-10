/* O mesmo guia público alimenta a prévia offline e a busca no servidor. */
globalThis.LinuGuide=(()=>{
 const projectFacts={
  ai:'YouResolve AI: protótipo que sinaliza divergências com dados fictícios e regras verificáveis; uma pessoa revisa os casos.',
  dyson:'DYSONOS V2: simulador em desenvolvimento para testar como distribuir carga entre servidores sem mexer numa rede real.',
  bitcoin:'Bitcoin Lab: simulador educativo. Mostra que alterar dados de um pagamento simulado faz a assinatura digital falhar.',
  shop:'Tá Barato Demais: web app Java/Spring Boot que compara ofertas cadastradas manualmente e guarda histórico de preços.',
  arak:'Arakhnex: interface visual para revisão de segurança, em desenvolvimento por Brunno Augusto. Andamento informado pelo autor: 36%.',
  dyson1:'DYSONOS original: projeto final do CS50x em Flask e SQLite que simula expansão da rede conforme aumenta a demanda.'
 };
 const facts={
  ai:['YouResolve AI é um protótipo React/TypeScript para investigar divergências financeiras com dados sintéticos. Aplica regras verificáveis e registra a revisão humana. O copiloto é simulado, não IA em produção.',['aiRepo','aiDemo']],
  dyson:['DYSONOS V2 é um simulador de infraestrutura em desenvolvimento, com topologia 3D em React, API Java/Spring Boot e PostgreSQL.',['dysonRepo']],
  bitcoin:['Bitcoin Lab ensina assinaturas digitais e integridade de dados em um simulador JavaScript que roda offline. Alterar um pagamento simulado faz a verificação da assinatura falhar.',['bitcoinRepo']],
  shop:['Tá Barato Demais compara ofertas cadastradas manualmente, com busca, filtros, histórico de preços e painel administrativo. Usa Java 21, Spring Boot, Thymeleaf e PostgreSQL. Não coleta preços automaticamente.',['shopRepo']],
  arak:[projectFacts.arak,['arakRepo']],
  dyson1:[projectFacts.dyson1,['dyson1Repo','dysonRepo']],
  owner:['O Cyber Samurai é o portfólio de Brunno Augusto. Eu sou o Linu, mascote e guia do site, não o autor.',['about','github']],
  projects:['Os destaques no site são YouResolve AI, DYSONOS V2 e Bitcoin Lab. No GitHub também estão Tá Barato Demais, Arakhnex (em desenvolvimento) e o DYSONOS original do CS50x.',['projects','github']],
  fullstack:['Tá Barato Demais demonstra uma aplicação web completa: catálogo, comparação de ofertas, painel administrativo e histórico de preços. DYSONOS V2 combina uma interface React com API Java/Spring Boot, PostgreSQL e topologia 3D.',['shopRepo','dysonRepo']],
  studies:['No GitHub de Brunno: exercícios do CS50x e o DYSONOS original. No perfil constam também um app Android de tarefas (Java/SQLite), um cadastro de usuários em Python e um protótipo de UX/UI no Figma.',['cs50Repo','dyson1Repo','github']],
  inventory:['No GitHub de Brunno: YouResolve AI, DYSONOS V2, Bitcoin Lab, Tá Barato Demais e Arakhnex (em desenvolvimento). Também há o DYSONOS original, exercícios do CS50x, o repositório de perfil e páginas de estudo como Faculdade e Matrix.',['github','cs50Repo','matrixRepo']],
  matrixwork:['O README de Matrix identifica o repositório como um trabalho de faculdade de Brunno Augusto. Há outras páginas HTML relacionadas no perfil; não são apresentadas como produtos.',['matrixRepo','github']],
  role:['Brunno Augusto estuda Engenharia da Computação e busca a primeira oportunidade em Engenharia de IA, Full Stack ou Cibersegurança.',['about','pt','en']],
  stack:['React e TypeScript aparecem no YouResolve AI; Java, Spring Boot e PostgreSQL no DYSONOS V2; JavaScript no Bitcoin Lab.',['tech','projects']],
  certs:['A seção Certificados reúne formação e estudos. A credencial CS50x de HarvardX tem verificação pública na edX.',['certs','edx']],
  cv:['O currículo está disponível em português e inglês. Escolha o PDF que você prefere.',['pt','en']],
  pt:['Aqui está o currículo em português.',['pt']],
  en:['Aqui está o currículo em inglês.',['en']],
  contact:['Você encontra os canais públicos no rodapé, incluindo e-mail e LinkedIn.',['contact','linkedin']],
  help:['Posso mostrar projetos, certificados e currículos do Brunno. Também dá pra me perguntar sobre um projeto específico.',['projects','certs','pt']],
  private:['Só posso orientar sobre informações públicas do portfólio. Pra falar com o Brunno, use os canais da seção Contato.',['contact']],
  unknown:['Não encontrei essa informação no portfólio. Posso mostrar os projetos, os certificados ou o currículo do Brunno.',['projects','certs','pt']]
 };
 Object.values(facts).forEach(v=>{Object.freeze(v[1]);Object.freeze(v);});
 const projects=new Set(Object.keys(projectFacts));
 const groups=Object.create(null);
 const catalogue=[...projects];
 for(let mask=1;mask<(1<<catalogue.length);mask++){
  const keys=catalogue.filter((_,i)=>mask&(1<<i));
  if(keys.length<2)continue;
  const key=keys.join('+');
  groups[key]=Object.freeze(keys);
  facts[key]=Object.freeze([
   keys.map(k=>projectFacts[k]).join('\n\n'),
   Object.freeze([...new Set(keys.flatMap(k=>facts[k][1]))])
  ]);
 }
 Object.freeze(facts);
 const projectKeys=k=>groups[k]??(projects.has(k)?[k]:[]);
 const keyFor=keys=>[...projects].filter(k=>keys.includes(k)).join('+');
 function nearby(word,name){
  if(Math.abs(word.length-name.length)>2)return false;
  let row=Array.from({length:name.length+1},(_,i)=>i);
  for(let x=1;x<=word.length;x++){
   const next=[x];
   for(let y=1;y<=name.length;y++)next[y]=Math.min(next[y-1]+1,row[y]+1,row[y-1]+Number(word[x-1]!==name[y-1]));
   row=next;
  }
  return row[name.length]<=2;
 }
 function mentions(value){
  const n=value.replace(/\byou[\s-]+resolve\b/g,'youresolve');
  const words=n.match(/[a-z0-9]+/g)||[];
  return [...projects].filter(k=>{
   if(k==='ai')return words.some(w=>w.startsWith('you')&&nearby(w,'youresolve'));
   const dyson=words.some(w=>w==='dyson'||w.startsWith('dy')&&nearby(w,'dysonos'));
   const first=dyson&&/\b(cs50x?|original|primeira versao|v1|flask)\b/.test(n);
   if(k==='dyson')return dyson&&(!first||/\bv2\b/.test(n));
   if(k==='dyson1')return first;
   if(k==='shop')return /\bbarato[ -]+demais\b|\bcomparador(?: de ofertas| de precos)?\b|\bhistorico de precos\b/.test(n);
   if(k==='arak')return words.some(w=>w.startsWith('ar')&&nearby(w,'arakhnex'));
   return words.some(w=>w.startsWith('bit')&&nearby(w,'bitcoin'));
  });
 }
 const norm=q=>q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const valid=k=>typeof k==='string'&&Object.hasOwn(facts,k);
 function route(q,previous){
  const n=norm(q), last=valid(previous)?previous:null;
  const nav=/\b(onde|qual|quero|ver|abrir|baixar|manda|mande|mostr\w*|link|acessar|download|comprovante)\b/.test(n);
  if(/\b(telefone|whatsapp|cpf|rg|senha|salario|idade|endereco residencial|numero pessoal|api.?key)\b/.test(n))return {key:'private',instant:true};
  const asksOwnership=/\b(quem|de quem|dono|autor|pertence|criou|criado|fez|desenvolveu|e seu|e do linu|e de linu|seu portfolio|voce fez|voce criou|portfolio do linu|portfolio e do linu)\b/.test(n);
  if(/\bportfolio\b|\bcyber samurai\b|\bsite\b/.test(n)&&asksOwnership||/^(quem e (voce|o linu|linu)|voce e (o )?brunno|voce e o dono)[!?. ]*$/.test(n))return {key:'owner',instant:true};
  if(/\b(matrix(?:00|1|3)?|matiz|faculdade)\b/.test(n)&&/\b(matrix(?:00|1|3)?|matiz)\b/.test(n))return {key:/\bmatiz\b/.test(n)?'inventory':'matrixwork',instant:true};
  if(/^\s*(oi|ola|ajuda|bom dia|boa tarde|boa noite)[!.?\s]*$/.test(n))return {key:'help',instant:true};
  if (/\b(cv|curriculo|resume)\b/.test(n)||(last==='cv'||last==='en'||last==='pt')&&/^(e\s+)?(em\s+)?(ingles|portugues|english|pt.?br)[?!.\s]*$/.test(n)){
   return {key:/\b(ingles|english)\b/.test(n)?'en':/\b(portugues|pt.?br)\b/.test(n)?'pt':'cv',instant:true};
  }
  const named=mentions(n);
  const previousKeys=projectKeys(last);
  const prevMultiple=previousKeys.length>1;
  const refersToBoth=/\b(ambos|os dois|esses dois|esses projetos|os tres|cada um|deles)\b/.test(n);
  const here=named.length?named:(refersToBoth&&prevMultiple?previousKeys:[]);
  const directCode=nav&&/repositorio|codigo|github|\bdemo\b|\blinks?\b/.test(n);
  if(here.length>1)return {key:keyFor(here),instant:directCode||here.length>3};
  if(here.length===1)return {key:here[0],instant:directCode||here[0]==='arak'};
  if(/\b(full ?stack)\b/.test(n)&&/\b(projeto|projetos|experiencia|exemplo|mostr\w*|demonstra\w*)\b/.test(n))return {key:'fullstack',instant:true};
  if(/\b(exercicios|projetos academicos|projetos da faculdade|app de tarefas|cadastro de usuarios|figma)\b/.test(n))return {key:'studies',instant:true};
  if(/\b(todos|lista|listar|quais|outros|mais)\b/.test(n)&&/\b(repositorios?|github)\b/.test(n))return {key:'inventory',instant:true};
  if(/^(?:link (?:do )?)?(?:github|repositorios)(?: do brunno)?[!? .]*$/.test(n))return {key:'inventory',instant:true};
  if (/\b(email|e-mail|linkedin|contato|falar com)\b/.test(n)&&!/youresolve|bitcoin|dyson/.test(n))return {key:'contact',instant:true};
  if(/github|repositorio|codigo|testo|\bdemo\b/.test(n)&&projects.has(last)&&!/youresolve|bitcoin|dyson/.test(n))return {key:last,instant:nav||/testo/.test(n),follow:true};
  if (/youresolve|conciliacao|divergencia|copiloto/.test(n))return {key:'ai',instant:nav&&/repositorio|codigo|github|demo/.test(n)};
  if (/dyson|topologia|simulador de redes|laboratorio wan/.test(n))return {key:'dyson',instant:nav&&/repositorio|codigo|github/.test(n)};
  if (/bitcoin|criptografia|assinatura digital|ciberseguranca|seguranca na pratica/.test(n))return {key:'bitcoin',instant:nav&&/repositorio|codigo|github/.test(n)};
  if (/certificad|\bcs50x?\b|\bedx\b|harvard/.test(n))return {key:'certs',instant:nav||/^certificados[.!?]*$/.test(n)};
  if (/vaga|oportunidade|estagio|carreira|formacao|estuda|quem e/.test(n))return {key:'role',instant:false};
  if (/tecnologia|stack|linguagem|habilidade|react|python/.test(n))return {key:/full\s*stack/.test(n)?'dyson':'stack',instant:nav&&/tecnologia/.test(n)};
  if (/engenharia de ia|\binteligencia artificial\b|\bia\b/.test(n))return {key:'ai',instant:false};
  if (/projetos?|portfolio/.test(n))return {key:'projects',instant:/^(ver|abrir|mostrar) (os )?projetos[!? .]*$|\b(quais|outros|mais|lista|liste|listar)\b/.test(n)};
  if(previousKeys.length)return {key:last,instant:prevMultiple&&directCode,follow:true};
  return {key:'unknown',instant:false};
 }
 const shortcut={projects:'projects',certs:'certs',cv:'cv'};
 return Object.freeze({facts,valid,route,projectKeys,projectFacts:Object.freeze(projectFacts),shortcut:Object.freeze(shortcut)});
})();
