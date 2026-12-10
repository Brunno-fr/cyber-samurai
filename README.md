# Cyber Samurai

Portfólio de **Brunno Augusto**, estudante de Engenharia da Computação com interesse em Engenharia de IA, Desenvolvimento Full Stack e Cibersegurança.

**Site oficial:** [brunnoalr.pages.dev](https://brunnoalr.pages.dev/)

O site conecta três cenários: o lago da abertura, o Universo Técnico e a travessia pelo pinheiro. As tecnologias e os projetos são exploráveis tanto com teclado e mouse quanto no celular. A trilha sonora e os efeitos de interface têm controles independentes.

## Desenvolvimento local

É um projeto em HTML, CSS e JavaScript, sem dependências de frontend. Com Python 3:

```sh
python -m http.server 8000 --directory src
```

Acesse [localhost:8000](http://localhost:8000/). Sem a infraestrutura Cloudflare, **Linu** funciona com respostas locais. O mascote é o guia do portfólio e não seu autor.

## Build e publicação

```sh
python build.py
```

O comando gera uma versão autônoma, um ZIP para abrir no Windows e o pacote `output/cyber-samurai-linu-ia-cloudflare.zip`. O último contém o Worker compilado com a base pública do guia. Para habilitar as respostas de IA no Cloudflare Pages, vincule **Workers AI** com o nome **AI**. O Worker responde a perguntas do portfólio; as respostas rápidas não precisam do modelo.

O repositório não inclui currículos. As imagens de certificados são **exemplos**, e o endereço de contato demonstrativo não recebe mensagens. Para ver as informações reais, visite o site oficial. Não inclua documentos pessoais nem credenciais no Git.

## Créditos

As marcas nos ícones identificam suas respectivas tecnologias e projetos. Consulte [os créditos dos ícones](src/assets/FICHAS-CREDITOS.txt) e os avisos de licença de terceiros na respectiva pasta.
