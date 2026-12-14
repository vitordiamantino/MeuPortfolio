# Portfólio de Vitor Diamantino

Site: https://vitor-portfolio-three.vercel.app

Página única em HTML, CSS e JavaScript puros, sem build. A única dependência é o three.js, copiado em `vendor/three/` com versão fixa (0.187.0, MIT), sem CDN. O deploy é feito pela Vercel a cada push: a branch `main` vai para produção e as demais geram preview.

## Rodar localmente

Os arquivos usam caminhos absolutos (`/css`, `/js`, `/assets`), então sirva a pasta por HTTP:

```
python -m http.server 4173
```

Depois abra http://127.0.0.1:4173.

## Estrutura

| Caminho | O quê |
|---|---|
| `index.html` | todo o conteúdo, em português |
| `css/style.css` | tokens de cor (tema claro e escuro), tipografia, layout e movimento |
| `js/script.js` | tema, idioma (tradução para inglês), menu e progresso de scroll |
| `js/three/stage.js` | palco 3D: um canvas fixo e um renderer; modo leve, loop parado fora da tela e volta para a foto se algo falhar |
| `js/three/avatar.js` | o avatar: carrega o GLB, pinta por região, põe o cabelo e gira a cabeça no vertex shader |
| `js/three/desk.js` | cena da mesa em "O que eu faço" (só desktop): avatar na poltrona e monitor com código rolando |
| `js/three/duel.js` | cena "Código × agentes de IA": o avatar e um robô (desenho próprio, de primitivas) num cabo de guerra de blocos |
| `models/avatar.glb` | modelo "BONECO", de DAPENHA (Sketchfab, CC BY 4.0), simplificado de 164 mil para 26 mil triângulos |
| `vendor/three/` | three.js 0.187.0 e, em `addons/`, o GLTFLoader |
| `assets/fonts/` | fontes locais em woff2 (Bricolage Grotesque, Geist, JetBrains Mono, Caveat; licença OFL) |
| `assets/projects/` | capas dos projetos em WebP |
| `robots.txt`, `sitemap.xml`, `llms.txt` | arquivos para buscadores e agentes de IA |

## Como funciona

- O texto em português fica no HTML. O inglês fica no dicionário `en` de `js/script.js`, ligado pelos atributos `data-i18n` e `data-i18n-html`.
- O JavaScript calcula o progresso de scroll de cada seção e grava em variáveis CSS (`--grow`, `--x`, `--p`); o CSS faz o resto.
- Sem JavaScript ou com movimento reduzido no sistema, todo o conteúdo aparece estático e o carrossel de projetos vira rolagem horizontal nativa.

## Para editar

- Projeto novo: copie um `<article class="pcard">` em `index.html` e acrescente a tradução em `en`.
- Cores: bloco `:root` no início de `css/style.css`.

## Contato

- GitHub: https://github.com/vitordiamantino
- LinkedIn: https://www.linkedin.com/in/vitor-diamantino-/
