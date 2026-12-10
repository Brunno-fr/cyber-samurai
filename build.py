from pathlib import Path
import base64, re, zipfile
root=Path(__file__).resolve().parent; src=root/'src'; out=root/'output'
out.mkdir(exist_ok=True)
p=src/'index.html'; s=re.sub(r'<noscript>.*?</noscript>', '', p.read_text(), flags=re.S)
for name in ('style.css','lago.css','encontro.css','pinguim.css','pinheiro.css','vidro.css','linu-chat.css','cabecalho-vidro.css','menu-vidro.css','fichas.css','certificados.css','rodape.css','som-lago.css','mais-projetos.css','tecnico-mobile.css'):
    s=s.replace(f'<link rel="stylesheet" href="{name}">','<style>\n'+(src/name).read_text()+'\n</style>')
for name in ('perfil.js','app.js','visual-load.js','scene.js','intro.js','menu-vidro.js','lago.js','lago-agua.js','encontro.js','linu-guia.js','pinguim.js','linu-optics.js','pinheiro.js','pinheiro-vivo.js','passagem.js','vidro.js','certificados.js','som-lago.js','projetos-flutuantes.js','tecnico-mobile.js'):
    css=(src/name).read_text()
    s=s.replace(f'<script src="{name}" defer></script>','')
    s=s.replace('</body>','<script>\n'+css.replace('</script',r'<\/script')+'\n</script>\n</body>')
for name,mime in [('selo-da-lua.png','image/png'),('selo-da-lua-favicon.png','image/png'),('arakhnex-transparente.png','image/png'),('ta-barato-original.png','image/png'),('lago-ao-luar-mix-limpo.mp3','audio/mpeg'),('vidro-suave-hover.wav','audio/wav'),('linu-toque.wav','audio/wav'),('linu-cabo.wav','audio/wav'),('tecla-efeitos-ligado.svg','image/svg+xml'),('tecla-efeitos-desligado.svg','image/svg+xml'),('vidro-suave-clique.wav','audio/wav'),('caminho-do-samurai-mix-limpo.mp3','audio/mpeg'),('pinheiros-na-neblina-mix-limpo.mp3','audio/mpeg'),('molduras-cyber-samurai.png','image/png'),('scene.webp','image/webp'),('lago-abertura.webp','image/webp'),('encontro-artes.webp','image/webp'),('icon.svg','image/svg+xml'),('dragon-field.png','image/png'),('pinguim.webp','image/webp'),('linu-sentado.webp','image/webp'),('linu-solas.webp','image/webp'),('pinheiro.webp','image/webp'),('trilha-entrada-hd.webp','image/webp'),('trilha-galhos.webp','image/webp'),('trilha-tronco.webp','image/webp'),('trilha-raizes.webp','image/webp'),('youresolve-original.png','image/png'),('dysonos-original.svg','image/svg+xml'),('dysonos-v2-interface.svg','image/svg+xml'),('bitcoin-original.svg','image/svg+xml'),('estudo-wan.svg','image/svg+xml'),('estudo-algoritmos.svg','image/svg+xml')]:
    rel='assets/'+name; uri='data:'+mime+';base64,'+base64.b64encode((src/rel).read_bytes()).decode();s=s.replace(rel,uri)
for mark in sorted((src/'assets').glob('ficha-*.svg')):
    s=s.replace(mark.relative_to(src).as_posix(),'data:image/svg+xml;base64,'+base64.b64encode(mark.read_bytes()).decode())
for cert in sorted((src/'assets/certificados').glob('*.webp')):
    rel=cert.relative_to(src).as_posix()
    s=s.replace(rel,'data:image/webp;base64,'+base64.b64encode(cert.read_bytes()).decode())
for cv in sorted((src/'assets/curriculos').glob('*.pdf')):
    s=s.replace(cv.relative_to(src).as_posix(),'data:application/pdf;base64,'+base64.b64encode(cv.read_bytes()).decode())
# Avoid relying on a live service in the downloaded standalone file.
s=s.replace('const isWeb=/^https?:$/.test(location.protocol);','const isWeb=false;')
(out/'cyber-samurai-linu-ia-preview.html').write_text(s)
with zipfile.ZipFile(out/'cyber-samurai-linu-ia-cloudflare.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
    for p in sorted(src.rglob('*')):
        if p.name=='_worker.js':z.writestr('_worker.js',(src/'linu-guia.js').read_text()+'\n'+p.read_text())
        elif p.is_file() and p.name!='arakhnex-original.png':z.write(p,p.relative_to(src))

with zipfile.ZipFile(out/'Cyber-Samurai-Linu-IA-Abrir-no-Windows.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
    z.write(out/'cyber-samurai-linu-ia-preview.html','Abrir Cyber Samurai.html')
    z.writestr('LEIA-ME.txt',('CYBER SAMURAI | PRÉVIA OFFLINE\r\n\r\nNo Windows, clique com o botão direito no ZIP e escolha Extrair Tudo.\r\nAbra Abrir Cyber Samurai.html da pasta extraída no Chrome ou no Edge.\r\nOs currículos estão disponíveis no site oficial.\r\nNão precisa publicar nem instalar nada.\r\n').encode('utf-8-sig'))
