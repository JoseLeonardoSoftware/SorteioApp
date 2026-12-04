# Quem é Você? — versão de teste

Aplicativo web instalável (PWA), pensado para Android e navegadores mobile.

## Como testar rapidamente
1. Extraia o arquivo ZIP.
2. Publique os arquivos em um endereço HTTPS, por exemplo usando GitHub Pages ou Netlify.
3. Abra o endereço no Chrome do Android.
4. Use **Tirar foto** ou **Galeria** para adicionar imagens.
5. Preencha o tema e a descrição e toque em **Girar a roleta**.
6. Para instalar, abra o menu do Chrome e escolha **Instalar aplicativo** ou **Adicionar à tela inicial** (o nome pode variar).

> Importante: a câmera e a instalação PWA exigem um contexto seguro (HTTPS ou localhost). Abrir o `index.html` diretamente como arquivo pode impedir alguns recursos.

## Armazenamento e privacidade
- As imagens são redimensionadas para até 1600 px no lado maior e salvas localmente no navegador usando IndexedDB.
- As fotos não são enviadas para um servidor.
- Limpar os dados do navegador ou desinstalar/remover os dados do site pode apagar as fotos.
- O espaço disponível depende do aparelho e do navegador.

## Estrutura
- `index.html`: telas e estrutura.
- `style.css`: identidade visual e animações.
- `app.js`: armazenamento, inclusão/remoção de fotos e sorteio.
- `manifest.json`: configuração de instalação.
- `sw.js`: cache para uso offline após a primeira visita.
- `icon.svg`: ícone do aplicativo.

## Observação
A opção “Tirar foto” usa o seletor de câmera do próprio Android. O comportamento exato pode variar conforme o navegador e o aparelho.
