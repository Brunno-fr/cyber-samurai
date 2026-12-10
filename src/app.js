'use strict';
const perfil = window.PERFIL || {nome:'Brunno'};
const repos={ai:'youresolve-ai',java:'dysonos-V2',security:'bitcoin-lab-educativo',js:'bitcoin-lab-educativo'};
const repo=(key,label)=>({href:'https://github.com/Brunno-fr/'+repos[key],label});
const study=(title,sub,text,detail,tags,tone)=>({title,sub,text,detail,tags,tone,kind:'Em estudo',detailLabel:'Foco de estudo'});
const applied=(title,sub,text,detail,tags,tone,proof,kind='Em projeto')=>({title,sub,text,detail,tags,tone,proof,kind,detailLabel:'Na prática'});
const tech={
 c:study('C','Fundamentos de computação','Estudo como a representação dos dados e o gerenciamento de memória afetam o comportamento de um programa.','Arrays e ponteiros ajudam a entender como os dados são acessados; alocação dinâmica exige controlar o tempo de vida da memória.',['Ponteiros','Memória','Estruturas de dados'],'#a0caff'),
 python:study('Python','Programação e automação','Uso os estudos de Python para praticar a decomposição de problemas em funções e trabalhar com dados estruturados.','O foco é separar entrada, processamento e saída, com validação e tratamento de erros.',['Funções','Estruturas de dados','Tratamento de erros'],'#ffe08c'),
 linux:study('Linux','Sistemas operacionais','Estudo o terminal como ferramenta para inspecionar processos, organizar arquivos e entender permissões.','Diferencio permissões de leitura, escrita e execução e o que muda entre dono, grupo e demais usuários.',['Shell','Processos','Permissões'],'#f6d38b'),
 java:applied('Java','Back-end e APIs','No DYSONOS V2, a API em Java e Spring Boot modela redes, zonas e nós de uma infraestrutura simulada.','A persistência usa PostgreSQL. O projeto inclui testes de integração com um banco temporário via Testcontainers.',['Java 21','Spring Boot','Testcontainers'],'#ffc69a',repo('java','Ver DYSONOS V2')),
 php:study('PHP','Desenvolvimento no servidor','Estudo o ciclo de uma requisição, da entrada do usuário à resposta gerada no servidor.','O foco é validar dados no servidor, distinguir autenticação de sessão e separar acesso ao banco da apresentação.',['HTTP','Validação','Sessões'],'#bcb9ff'),
 sql:applied('SQL','Modelagem e persistência','No DYSONOS V2, PostgreSQL persiste a hierarquia entre redes, zonas e nós.','Além das relações, o projeto documenta migrações versionadas com Flyway para evoluir o esquema sem apagar registros.',['PostgreSQL','Relacionamentos','Flyway'],'#9bdbff',repo('java','Ver banco e arquitetura')),
 sqlite:study('SQLite','Banco de dados embarcado','Estudo persistência relacional em um banco armazenado em arquivo, sem servidor separado.','O foco é organizar tabelas, garantir a consistência entre registros e usar transações para agrupar mudanças.',['Banco embarcado','Chaves estrangeiras','Transações'],'#94dbf9'),
 flask:study('Flask','Back-end com Python','Estudo como organizar rotas, respostas HTTP e lógica de aplicação em um serviço web pequeno.','O foco é separar as rotas das regras de negócio para facilitar a validação e os testes.',['Python','Rotas HTTP','Testabilidade'],'#e1edf6'),
 github:applied('Git & GitHub','Versionamento e documentação','Organizo projetos públicos para que outra pessoa consiga ler o código, rodar a aplicação e avaliar as decisões técnicas.','No Bitcoin Lab, o repositório separa código e testes. O GitHub Actions executa verificações antes da publicação.',['Commits','README','GitHub Actions'],'#f1e4ff',{href:'https://github.com/Brunno-fr',label:'Ver meu GitHub'}),
 ai:applied('Engenharia de IA','Protótipo e avaliação','O YouResolve AI compara investigação manual e assistida de divergências financeiras usando dados sintéticos.','As regras são separadas do copiloto simulado. As evidências ficam visíveis e a decisão final é humana. O protótipo não roda um modelo de IA em produção.',['Regras testáveis','Dados sintéticos','Revisão humana'],'#a8f5e6',repo('ai','Ver YouResolve AI'),'Protótipo'),
 javascript:applied('JavaScript','Lógica e interface no navegador','No Bitcoin Lab, o motor criptográfico fica separado da interface, sem dependências em tempo de execução.','Uma máquina de estados controla o avanço das missões; testes exercitam a lógica sem depender da interface.',['Módulos','Máquina de estados','Testes'],'#ffe581',repo('js','Ver Bitcoin Lab')),
 html:applied('HTML5','Semântica e acessibilidade','O portfólio usa seções nomeadas, botões nativos e diálogos que funcionam com teclado.','Os ícones têm nomes acessíveis. As fichas usam títulos e foco visível para diferenciar conteúdo de navegação.',['Semântica','Diálogo nativo','Teclado'],'#ffc09e',{href:'#habilidades',label:'Ver a cena interativa'}),
 css:applied('CSS3','Layout e movimento','Neste portfólio, as interfaces se reorganizam entre celular e desktop sem depender do tamanho da arte.','Camadas, máscaras e mídia de movimento reduzido mantêm a leitura e a navegação sem exigir animações.',['Grid e Flexbox','Máscaras','Movimento reduzido'],'#a7bdff',{href:'#habilidades',label:'Ver a cena interativa'}),
 android:study('Android','Fundamentos de mobile','Estudo a estrutura de uma aplicação móvel: telas, navegação, estado e permissões.','O foco é entender como o ciclo de vida afeta a interface quando o app muda de tela ou vai para segundo plano.',['Ciclo de vida','Navegação','Permissões'],'#a6edbb'),
 kali:study('Kali Linux','Ambientes de laboratório','Estudo Linux voltado à segurança em ambientes próprios ou autorizados.','O foco é delimitar o escopo de um laboratório, registrar evidências e entender a diferença entre diagnóstico e validação defensiva.',['Escopo autorizado','Ambiente isolado','Evidências'],'#a4caff'),
 security:applied('Redes & Segurança','Infraestrutura e integridade','Estudo conectividade com IPv4 e rotas estáticas em laboratório, e integridade de dados no Bitcoin Lab.','Na simulação, alterar um pagamento depois de assinar faz a verificação da assinatura falhar.',['IPv4','Roteamento','Assinaturas digitais'],'#a4f2df',repo('security','Ver Bitcoin Lab'),'Laboratório e projeto'),
 about:{...applied('Brunno Augusto','Engenharia da Computação','Sou estudante de Engenharia da Computação e busco minha primeira oportunidade em Engenharia de IA, Desenvolvimento Full Stack ou Cibersegurança.','No portfólio, separo o que já implementei em projetos do que ainda estou estudando.',['Engenharia de IA','Full Stack','Cibersegurança'],'#b9dbff',{href:'#sobre',label:'Ver apresentação'},'Apresentação'),detailLabel:'Meu foco'},
 wan:study('Laboratório WAN','Roteamento estático no Packet Tracer','Configurei dois roteadores, duas redes locais IPv4 e um enlace serial para praticar roteamento entre redes.','Validei respostas de ping a partir de um PC para interfaces remotas. O exercício ajuda a separar falhas de conectividade de rotas ausentes.',['Cisco Packet Tracer','IPv4','Rotas estáticas'],'#a4f2df'),
 algorithms:study('Algoritmos e estruturas','Custo computacional','Comparo busca linear e busca binária pela quantidade de operações à medida que a entrada cresce.','Busca binária pressupõe dados ordenados e acesso direto; listar todos os resultados também tem um custo próprio.',['Big O','Busca linear','Busca binária'],'#c7c3ff')
};
const $ = s=>document.querySelector(s);
document.querySelectorAll('[data-name]').forEach(el=>el.textContent=perfil.nome||'Brunno');document.title=`${perfil.nome||'Brunno'} | Cyber Samurai`;
const detailMarks={
 python:{src:'assets/ficha-python.svg',credit:'Símbolo Python: Python Software Foundation'},
 kali:{src:'assets/ficha-kali.svg',credit:'Símbolo do Kali Linux'},
 android:{src:'assets/ficha-android.svg',credit:'Robô Android adaptado de trabalho do Google, sob a licença CC BY 3.0.'},
 c:{src:'assets/ficha-c.svg',credit:'Marca de C · vetor Devicon'},
 linux:{src:'assets/ficha-linux.svg',credit:'Marca de Linux (Tux) · vetor Devicon'},
 java:{src:'assets/ficha-java.svg',credit:'Marca de Java · vetor Devicon'},
 php:{src:'assets/ficha-php.svg',credit:'Marca de PHP · vetor Devicon'},
 sqlite:{src:'assets/ficha-sqlite.svg',credit:'Marca de SQLite · vetor Devicon'},
 flask:{src:'assets/ficha-flask.svg',credit:'Marca de Flask · vetor Devicon'},
 github:{src:'assets/ficha-github.svg',credit:'Marca de GitHub · vetor Devicon'},
 javascript:{src:'assets/ficha-javascript.svg',credit:'Marca de JavaScript · vetor Devicon'},
 html:{src:'assets/ficha-html.svg',credit:'Marca de HTML5 · vetor Devicon'},
 css:{src:'assets/ficha-css.svg',credit:'Marca de CSS3 · vetor Devicon'},
 sql:{src:'assets/ficha-sql.svg',credit:'Banco relacional'},
 ai:{src:'assets/ficha-ai.svg',credit:'Chip de IA'},
 security:{src:'assets/ficha-security.svg',credit:'Escudo de segurança'},
 about:{src:'assets/ficha-about.svg',credit:'Perfil profissional'},
};
const studyIcons={wan:'<rect x="7.5" y="2.5" width="9" height="5" rx="1.4"/><rect x="2" y="17" width="6.5" height="4.5" rx="1.4"/><rect x="15.5" y="17" width="6.5" height="4.5" rx="1.4"/><path d="M12 8v5m-6.75 4v-4H18.75v4"/>',algorithms:'<path d="M3 3v18h18M6 17l5-3 4-4 5-6"/><circle cx="11" cy="14" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="20" cy="4" r="1"/>'};
function techIcon(key){
 const mark=detailMarks[key];
 if(mark)return `<img class="detail-brand-symbol" data-brand="${key}" src="${mark.src}" alt="" title="${mark.credit}" width="48" height="48" draggable="false">`;
 return studyIcons[key]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.48" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${studyIcons[key]}</svg>`:'';
}
const dialog=$('#detail');
const link=$('#detail-link');

function openDetail(key,source){
 const t=tech[key];if(!t||dialog.open)return;
 source?.focus({preventScroll:true});
 dialog.style.setProperty('--tech-tone',t.tone);
 $('#detail-symbol').innerHTML=techIcon(key);
 $('#detail-index').textContent=t.sub;
 $('#detail-title').textContent=t.title;
 $('#detail-kind').textContent=t.kind;
 $('#detail-text').textContent=t.text;
 $('#detail-note-title').textContent=t.detailLabel;
 $('#detail-note').textContent=t.detail;
 $('#detail-tags').replaceChildren(...t.tags.map(tag=>{const pill=document.createElement('span');pill.textContent=tag;return pill;}));
 link.hidden=!t.proof;
 if(t.proof){
  link.href=t.proof.href;
  const outside=!t.proof.href.startsWith('#');
  link.textContent=t.proof.label;
  const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');
  arrow.setAttribute('viewBox','0 0 16 16');arrow.setAttribute('aria-hidden','true');
  const glyph=document.createElementNS(arrow.namespaceURI,'path');
  glyph.setAttribute('d',outside?'M4 12 12 4M6 4h6v6':'M3 8h10m-4-4 4 4-4 4');
  glyph.setAttribute('fill','none');glyph.setAttribute('stroke','currentColor');
  glyph.setAttribute('stroke-linecap','round');glyph.setAttribute('stroke-linejoin','round');
  glyph.setAttribute('stroke-width','1.55');
  arrow.append(glyph);link.append(arrow);
  if(outside){link.target='_blank';link.rel='noopener noreferrer';}
  else{link.removeAttribute('target');link.removeAttribute('rel');}
 }else{link.removeAttribute('href');link.removeAttribute('target');link.removeAttribute('rel');link.textContent='';}
 dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tech]');if(b)openDetail(b.dataset.tech,b);});
dialog.querySelectorAll('.close,.close-alt').forEach(button=>button.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
link.addEventListener('click',async e=>{
 if(link.target==='_blank'){dialog.close();return;}
 if(document.fullscreenElement){
  e.preventDefault();const href=link.hash;dialog.close();
  try{await document.exitFullscreen();}catch{}
  location.hash=href;
 }else dialog.close();
});
const contactEmail=$('#contact-email'),copyContact=$('#copy-contact-email'),copyStatus=$('#email-copy-status');
if(contactEmail&&copyContact&&copyStatus){
  let copyTimer;
  copyContact.hidden=false;
  copyContact.addEventListener('click',async()=>{
    clearTimeout(copyTimer);
    copyStatus.textContent='';
    const value=contactEmail.textContent.trim();
    try{
      await navigator.clipboard.writeText(value);
      copyStatus.textContent='E-mail copiado!';
    }catch{
      const selection=window.getSelection();
      if(selection){
        const range=document.createRange();range.selectNodeContents(contactEmail);
        selection.removeAllRanges();selection.addRange(range);
      }
      let copied=false;
      try{copied=document.execCommand('copy')}catch{}
      if(copied)selection?.removeAllRanges();
      copyStatus.textContent=copied?'E-mail copiado!':'Copie o endereço selecionado.';
    }
    copyTimer=setTimeout(()=>{copyStatus.textContent=''},4500);
  });
}

