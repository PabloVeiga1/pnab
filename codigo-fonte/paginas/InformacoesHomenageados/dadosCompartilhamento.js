import aurelioFeed from "../../../Compartilha - Caminho de Bronze/Aurelio/whats - Retrado/Feed.png";
import aurelioStoriesLink from "../../../Compartilha - Caminho de Bronze/Aurelio/whats - Stories/Status whats.png";

import gracilianoFeed from "../../../Compartilha - Caminho de Bronze/Graciliano/whats - Retrado/Feed.png";
import gracilianoStoriesLink from "../../../Compartilha - Caminho de Bronze/Graciliano/whats - Stories/Status whats.png";

import jorgeFeed from "../../../Compartilha - Caminho de Bronze/Jorge/whats - Retrado/Feed.png";
import jorgeStoriesLink from "../../../Compartilha - Caminho de Bronze/Jorge/whats - Stories/Status whats.png";

import ledoFeed from "../../../Compartilha - Caminho de Bronze/Ledo/whats - Retrado/Feed.png";
import ledoStoriesLink from "../../../Compartilha - Caminho de Bronze/Ledo/whats - Stories/Status whats.png";

import niseFeed from "../../../Compartilha - Caminho de Bronze/Nise/whats - Retrado/Feed.png";
import niseStoriesLink from "../../../Compartilha - Caminho de Bronze/Nise/whats - Stories/Status whats.png";

import pauloFeed from "../../../Compartilha - Caminho de Bronze/Paulo/whats - Retrado/Feed.png";
import pauloStoriesLink from "../../../Compartilha - Caminho de Bronze/Paulo/whats - Stories/Status whats.png";

// Link oficial do perfil do Instagram do PNAB
export const LINK_INSTAGRAM_PNAB = "https://www.instagram.com/caminhodebronze/";
export const LINK_INSTAGRAM_FALLBACK = "https://www.instagram.com/caminhodebronze/";

export const IMAGENS_COMPARTILHAMENTO = {
  aurelio: {
    feed: aurelioFeed,
    stories: aurelioStoriesLink,
  },
  graci: {
    feed: gracilianoFeed,
    stories: gracilianoStoriesLink,
  },
  jorge: {
    feed: jorgeFeed,
    stories: jorgeStoriesLink,
  },
  ledo: {
    feed: ledoFeed,
    stories: ledoStoriesLink,
  },
  nise: {
    feed: niseFeed,
    stories: niseStoriesLink,
  },
  paulo: {
    feed: pauloFeed,
    stories: pauloStoriesLink,
  },
};

export function obterImagensCompartilhamento(slug) {
  return IMAGENS_COMPARTILHAMENTO[slug] || null;
}

export function obterUrlInstagramPnab() {
  return LINK_INSTAGRAM_PNAB || LINK_INSTAGRAM_FALLBACK;
}

export function gerarTextoCompartilhamento(perfilInfo, desafio) {
  const nomeHomenageado = perfilInfo?.nome || "um homenageado";
  const tituloConquista = desafio?.recompensa?.titulo || "Caminho de Bronze";
  const base = `Conquista desbloqueada no Caminho de Bronze! Concluí o desafio de ${nomeHomenageado} e garanti a insígnia "${tituloConquista}".`;

  if (LINK_INSTAGRAM_PNAB) {
    return `${base} Conheça o projeto no Instagram: ${LINK_INSTAGRAM_PNAB}`;
  }
  return base;
}

export async function criarArquivoImagem(urlImagem, nomeArquivo) {
  const resposta = await fetch(urlImagem);
  const blob = await resposta.blob();
  const tipo = blob.type || "image/png";
  return new File([blob], nomeArquivo, { type: tipo });
}

export function suportaCompartilhamentoComArquivo(arquivo) {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  if (typeof navigator.canShare !== "function") {
    return false;
  }
  try {
    return navigator.canShare({ files: [arquivo] });
  } catch {
    return false;
  }
}

export function baixarImagemConquista(urlImagem, nomeArquivo) {
  const link = document.createElement("a");
  link.href = urlImagem;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
