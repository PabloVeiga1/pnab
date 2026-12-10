import React, { useEffect, useState } from "react";
import { FiShare2, FiX } from "react-icons/fi";
import { obterDesafio } from "../dadosDesafios.js";
import { obterPerfil } from "../dadosPerfisHomenageados.js";
import {
  LINK_INSTAGRAM_PNAB,
  baixarImagemConquista,
  criarArquivoImagem,
  gerarTextoCompartilhamento,
  obterImagensCompartilhamento,
  suportaCompartilhamentoComArquivo,
} from "../dadosCompartilhamento.js";
import "./ModalCompartilharConquista.css";

export default function ModalCompartilharConquista(props) {
  if (!props.aberto) {
    return null;
  }

  return <ModalCompartilharConteudo {...props} />;
}

function ModalCompartilharConteudo({ perfilSlug, onFechar }) {
  const [formato, setFormato] = useState("stories"); // 'stories' | 'feed'
  const [compartilhando, setCompartilhando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const perfilInfo = obterPerfil(perfilSlug);
  const desafio = obterDesafio(perfilSlug);
  const imagens = obterImagensCompartilhamento(perfilSlug);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onFechar?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onFechar]);

  if (!perfilInfo || !desafio || !imagens) {
    return null;
  }

  const imagemAtual = formato === "feed" ? imagens.feed : imagens.stories;
  const nomeArquivo = `conquista-${perfilInfo.slug}-${formato}.png`;

  const handleCompartilharNativo = async () => {
    if (compartilhando) return;

    setCompartilhando(true);
    setAviso(null);

    const titulo = `Conquista: ${desafio.recompensa.titulo}`;
    const texto = gerarTextoCompartilhamento(perfilInfo, desafio);

    try {
      const arquivo = await criarArquivoImagem(imagemAtual, nomeArquivo);

      if (suportaCompartilhamentoComArquivo(arquivo)) {
        await navigator.share({
          files: [arquivo],
          title: titulo,
          text: texto,
        });
        return;
      }

      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: titulo, text: texto });
        return;
      }

      baixarImagemConquista(imagemAtual, nomeArquivo);
      setAviso("Compartilhamento nativo indisponível neste navegador. A imagem foi salva no dispositivo.");
    } catch (erro) {
      if (erro?.name !== "AbortError") {
        baixarImagemConquista(imagemAtual, nomeArquivo);
        setAviso("Não foi possível abrir o menu nativo. A imagem foi salva no dispositivo.");
      }
    } finally {
      setCompartilhando(false);
    }
  };

  return (
    <div
      className="modal-compartilhar-overlay"
      onClick={() => onFechar?.()}
      role="presentation"
    >
      <div
        className="modal-compartilhar-palco"
        role="dialog"
        aria-modal="true"
        aria-label={`Compartilhar conquista ${desafio.recompensa.titulo}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra superior minimalista sobre a tela */}
        <div className="modal-compartilhar-topo">
          <div
            className="modal-compartilhar-formato-tabs"
            role="tablist"
            aria-label="Formato da imagem"
          >
            <button
              type="button"
              role="tab"
              aria-selected={formato === "stories"}
              className={`modal-compartilhar-tab ${formato === "stories" ? "ativo" : ""}`}
              onClick={() => {
                setFormato("stories");
                setAviso(null);
              }}
            >
              Stories
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formato === "feed"}
              className={`modal-compartilhar-tab ${formato === "feed" ? "ativo" : ""}`}
              onClick={() => {
                setFormato("feed");
                setAviso(null);
              }}
            >
              Feed
            </button>
          </div>

          <button
            type="button"
            className="modal-compartilhar-fechar-topo"
            onClick={() => onFechar?.()}
            aria-label="Fechar"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Imagem grande da conquista */}
        <div className="modal-compartilhar-imagem-wrap">
          <div className="modal-compartilhar-arte-frame">
            <img
              src={imagemAtual}
              alt={`Conquista ${desafio.recompensa.titulo} - ${perfilInfo.nome}`}
              className="modal-compartilhar-imagem-grande"
            />

            {formato === "stories" && (
              <a
                href={LINK_INSTAGRAM_PNAB}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-compartilhar-link-instagram"
                aria-label="Acesse o Caminho de Bronze no Instagram"
                title="Abrir Instagram @caminhodebronze"
              />
            )}
          </div>

          {aviso && (
            <div className="modal-compartilhar-aviso" role="status">
              {aviso}
            </div>
          )}

          {/* Botão único de compartilhar sobre o canto inferior da imagem */}
          <button
            type="button"
            className="modal-compartilhar-fab"
            onClick={handleCompartilharNativo}
            disabled={compartilhando}
          >
            <FiShare2 size={17} aria-hidden="true" />
            <span>{compartilhando ? "Abrindo..." : "Compartilhar"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
