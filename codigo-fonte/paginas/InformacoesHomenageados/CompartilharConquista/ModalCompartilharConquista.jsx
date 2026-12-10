import React, { useEffect, useState } from "react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { FiCheck, FiDownload, FiExternalLink, FiShare2, FiX } from "react-icons/fi";
import { obterDesafio } from "../dadosDesafios.js";
import { obterPerfil } from "../dadosPerfisHomenageados.js";
import {
  LINK_INSTAGRAM_PNAB,
  baixarImagemConquista,
  criarArquivoImagem,
  gerarTextoCompartilhamento,
  obterImagensCompartilhamento,
  obterUrlInstagramPnab,
  suportaCompartilhamentoComArquivo,
} from "../dadosCompartilhamento.js";
import "./ModalCompartilharConquista.css";

export default function ModalCompartilharConquista(props) {
  if (!props.aberto) {
    return null;
  }

  return <ModalCompartilharConteudo {...props} />;
}

function ModalCompartilharConteudo({
  perfilSlug,
  modoConclusao = false,
  onFechar,
  onVoltarPerfil,
  onRefazer,
}) {
  const [formato, setFormato] = useState("stories"); // 'stories' | 'feed'
  const [canais, setCanais] = useState({ whatsapp: true, instagram: true });
  const [compartilhando, setCompartilhando] = useState(false);
  const [etapaPendenteInstagram, setEtapaPendenteInstagram] = useState(false);
  const [feedback, setFeedback] = useState(null); // { tipo: 'sucesso' | 'info' | 'erro', mensagem: string }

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
  const nenhumCanalSelecionado = !canais.whatsapp && !canais.instagram;

  const alternarCanal = (canal) => {
    setFeedback(null);
    setEtapaPendenteInstagram(false);
    setCanais((atual) => ({
      ...atual,
      [canal]: !atual[canal],
    }));
  };

  const selecionarFormato = (novoFormato) => {
    setFormato(novoFormato);
    setFeedback(null);
    setEtapaPendenteInstagram(false);
  };

  const copiarLegendaSilenciosamente = async (texto) => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return false;
    }
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      return false;
    }
  };

  const compartilharNoInstagram = async ({ arquivo, texto, viaWebShare, baixarAntes }) => {
    if (viaWebShare) {
      await navigator.share({
        files: [arquivo],
        title: `Conquista: ${desafio.recompensa.titulo}`,
        text: texto,
      });
      setEtapaPendenteInstagram(false);
      setFeedback({
        tipo: "sucesso",
        mensagem:
          "Imagem pronta! Escolha o Instagram (Stories ou Feed) para publicar sua conquista.",
      });
      return;
    }

    if (baixarAntes) {
      baixarImagemConquista(imagemAtual, nomeArquivo);
    }
    await copiarLegendaSilenciosamente(texto);
    window.open(obterUrlInstagramPnab(), "_blank", "noopener,noreferrer");
    setEtapaPendenteInstagram(false);
    setFeedback({
      tipo: "info",
      mensagem:
        "Imagem salva no dispositivo e legenda copiada! Publique nos seus Stories ou Feed do Instagram.",
    });
  };

  const handleCompartilhar = async () => {
    if (nenhumCanalSelecionado || compartilhando) return;

    setCompartilhando(true);
    setFeedback(null);

    const texto = gerarTextoCompartilhamento(perfilInfo, desafio);

    try {
      const arquivo = await criarArquivoImagem(imagemAtual, nomeArquivo);
      const webShareDisponivel = suportaCompartilhamentoComArquivo(arquivo);

      if (canais.whatsapp && canais.instagram) {
        if (webShareDisponivel) {
          await navigator.share({
            files: [arquivo],
            title: `Conquista: ${desafio.recompensa.titulo}`,
            text: texto,
          });
          setEtapaPendenteInstagram(true);
          setFeedback({
            tipo: "sucesso",
            mensagem:
              "1º passo enviado! Agora toque no botão abaixo para compartilhar também no Instagram.",
          });
        } else {
          baixarImagemConquista(imagemAtual, nomeArquivo);
          await copiarLegendaSilenciosamente(texto);
          window.open(
            `https://wa.me/?text=${encodeURIComponent(texto)}`,
            "_blank",
            "noopener,noreferrer"
          );
          setEtapaPendenteInstagram(true);
          setFeedback({
            tipo: "info",
            mensagem:
              "Imagem baixada e WhatsApp aberto! Em seguida, toque abaixo para abrir o Instagram e postar.",
          });
        }
        return;
      }

      if (canais.whatsapp) {
        if (webShareDisponivel) {
          await navigator.share({
            files: [arquivo],
            title: `Conquista: ${desafio.recompensa.titulo}`,
            text: texto,
          });
          setFeedback({
            tipo: "sucesso",
            mensagem: "Escolha o WhatsApp para enviar a imagem da sua conquista!",
          });
        } else {
          baixarImagemConquista(imagemAtual, nomeArquivo);
          await copiarLegendaSilenciosamente(texto);
          window.open(
            `https://wa.me/?text=${encodeURIComponent(texto)}`,
            "_blank",
            "noopener,noreferrer"
          );
          setFeedback({
            tipo: "info",
            mensagem:
              "Imagem salva no dispositivo e WhatsApp aberto! Anexe a imagem baixada na conversa ou Status.",
          });
        }
        return;
      }

      if (canais.instagram) {
        await compartilharNoInstagram({
          arquivo,
          texto,
          viaWebShare: webShareDisponivel,
          baixarAntes: true,
        });
      }
    } catch (erro) {
      if (erro?.name === "AbortError") {
        setFeedback({
          tipo: "info",
          mensagem: "Compartilhamento cancelado. Você pode tentar novamente quando quiser.",
        });
      } else {
        baixarImagemConquista(imagemAtual, nomeArquivo);
        setFeedback({
          tipo: "info",
          mensagem:
            "Não foi possível abrir o menu nativo. A imagem foi baixada para você compartilhar manualmente.",
        });
      }
    } finally {
      setCompartilhando(false);
    }
  };

  const handleConcluirEtapaInstagram = async () => {
    if (compartilhando) return;
    setCompartilhando(true);
    const texto = gerarTextoCompartilhamento(perfilInfo, desafio);

    try {
      const arquivo = await criarArquivoImagem(imagemAtual, nomeArquivo);
      const webShareDisponivel = suportaCompartilhamentoComArquivo(arquivo);
      await compartilharNoInstagram({
        arquivo,
        texto,
        viaWebShare: webShareDisponivel,
        baixarAntes: false,
      });
    } catch (erro) {
      if (erro?.name !== "AbortError") {
        window.open(obterUrlInstagramPnab(), "_blank", "noopener,noreferrer");
        setEtapaPendenteInstagram(false);
      }
    } finally {
      setCompartilhando(false);
    }
  };

  const obterRotuloBotaoCompartilhar = () => {
    if (compartilhando) return "Preparando imagem...";
    if (canais.whatsapp && canais.instagram) return "Compartilhar no WhatsApp e Instagram";
    if (canais.whatsapp) return "Compartilhar no WhatsApp";
    if (canais.instagram) return "Compartilhar no Instagram";
    return "Selecione WhatsApp ou Instagram";
  };

  return (
    <div
      className="modal-compartilhar-overlay"
      onClick={() => onFechar?.()}
      role="presentation"
    >
      <div
        className="modal-compartilhar-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-compartilhar-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-compartilhar-fechar-topo"
          onClick={() => onFechar?.()}
          aria-label="Fechar janela"
        >
          <FiX size={18} />
        </button>

        {modoConclusao ? (
          <>
            <div className="modal-compartilhar-icone-wrapper">
              <img
                src={desafio.recompensa.icone}
                alt={desafio.recompensa.titulo}
                className="modal-compartilhar-icone"
              />
            </div>

            <h2 id="modal-compartilhar-titulo" className="modal-compartilhar-titulo">
              Parabéns!
            </h2>
            <p className="modal-compartilhar-subtitulo">
              Você concluiu o Desafio de <strong>{perfilInfo.nome}</strong>!
            </p>

            <div className="modal-compartilhar-conquista-box">
              <span className="modal-compartilhar-tag">Recompensa Desbloqueada</span>
              <strong className="modal-compartilhar-nome">
                {desafio.recompensa.titulo}
              </strong>
              <p className="modal-compartilhar-desc">{desafio.recompensa.conquista}</p>
            </div>
          </>
        ) : (
          <>
            <div className="modal-compartilhar-cabecalho-simples">
              <div className="modal-compartilhar-mini-icone">
                <img
                  src={desafio.recompensa.icone}
                  alt={desafio.recompensa.titulo}
                />
              </div>
              <div className="modal-compartilhar-cabecalho-textos">
                <span className="modal-compartilhar-tag">Conquista desbloqueada</span>
                <h2 id="modal-compartilhar-titulo" className="modal-compartilhar-titulo-menor">
                  Compartilhar conquista
                </h2>
                <p className="modal-compartilhar-subtitulo-menor">
                  {desafio.recompensa.titulo} • {perfilInfo.nome}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Seleção de formato (Stories com link do PNAB / Feed) e prévia */}
        <div className="modal-compartilhar-secao">
          <div className="modal-compartilhar-secao-topo">
            <span className="modal-compartilhar-label">Formato da arte</span>
            <div className="modal-compartilhar-formato-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={formato === "stories"}
                className={`modal-compartilhar-tab ${formato === "stories" ? "ativo" : ""}`}
                onClick={() => selecionarFormato("stories")}
              >
                Stories / Status
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={formato === "feed"}
                className={`modal-compartilhar-tab ${formato === "feed" ? "ativo" : ""}`}
                onClick={() => selecionarFormato("feed")}
              >
                Feed / Retrato
              </button>
            </div>
          </div>

          <div className="modal-compartilhar-preview-box">
            <img
              src={imagemAtual}
              alt={`Prévia da conquista ${desafio.recompensa.titulo} no formato ${formato}`}
              className={`modal-compartilhar-preview-img ${formato}`}
            />
            <button
              type="button"
              className="modal-compartilhar-baixar-btn"
              onClick={() => baixarImagemConquista(imagemAtual, nomeArquivo)}
              title="Salvar imagem no dispositivo"
            >
              <FiDownload size={14} aria-hidden="true" />
              <span>Baixar</span>
            </button>
          </div>
        </div>

        {/* Seleção de canais: WhatsApp, Instagram ou Ambos */}
        <div className="modal-compartilhar-secao">
          <span className="modal-compartilhar-label">
            Escolha onde compartilhar (um ou ambos)
          </span>

          <div className="modal-compartilhar-canais-grid">
            <button
              type="button"
              className={`modal-compartilhar-canal-card whatsapp ${
                canais.whatsapp ? "selecionado" : ""
              }`}
              onClick={() => alternarCanal("whatsapp")}
              aria-pressed={canais.whatsapp}
            >
              <span className="modal-compartilhar-canal-icone whatsapp">
                <FaWhatsapp size={20} aria-hidden="true" />
              </span>
              <span className="modal-compartilhar-canal-nome">WhatsApp</span>
              <span className="modal-compartilhar-canal-check" aria-hidden="true">
                {canais.whatsapp && <FiCheck size={14} />}
              </span>
            </button>

            <button
              type="button"
              className={`modal-compartilhar-canal-card instagram ${
                canais.instagram ? "selecionado" : ""
              }`}
              onClick={() => alternarCanal("instagram")}
              aria-pressed={canais.instagram}
            >
              <span className="modal-compartilhar-canal-icone instagram">
                <FaInstagram size={20} aria-hidden="true" />
              </span>
              <span className="modal-compartilhar-canal-nome">Instagram</span>
              <span className="modal-compartilhar-canal-check" aria-hidden="true">
                {canais.instagram && <FiCheck size={14} />}
              </span>
            </button>
          </div>
        </div>

        {feedback && (
          <div className={`modal-compartilhar-feedback ${feedback.tipo}`} role="status">
            {feedback.mensagem}
          </div>
        )}

        {/* Botões de ação */}
        <div className="modal-compartilhar-botoes">
          {etapaPendenteInstagram ? (
            <button
              type="button"
              className="modal-compartilhar-btn instagram-passo"
              onClick={handleConcluirEtapaInstagram}
              disabled={compartilhando}
            >
              <FaInstagram size={18} aria-hidden="true" />
              <span>2º passo: Compartilhar no Instagram</span>
            </button>
          ) : (
            <button
              type="button"
              className="modal-compartilhar-btn principal"
              onClick={handleCompartilhar}
              disabled={nenhumCanalSelecionado || compartilhando}
            >
              <FiShare2 size={18} aria-hidden="true" />
              <span>{obterRotuloBotaoCompartilhar()}</span>
            </button>
          )}

          {LINK_INSTAGRAM_PNAB && (
            <a
              href={LINK_INSTAGRAM_PNAB}
              target="_blank"
              rel="noopener noreferrer"
              className="modal-compartilhar-btn link-ig"
            >
              <FaInstagram size={16} aria-hidden="true" />
              <span>Visitar Instagram do PNAB</span>
              <FiExternalLink size={14} aria-hidden="true" />
            </a>
          )}

          {modoConclusao ? (
            <>
              <button
                type="button"
                className="modal-compartilhar-btn secundario"
                onClick={onVoltarPerfil || onFechar}
              >
                Agora não • Voltar ao Perfil
              </button>
              {onRefazer && (
                <button
                  type="button"
                  className="modal-compartilhar-btn texto"
                  onClick={onRefazer}
                >
                  Refazer Desafio
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="modal-compartilhar-btn secundario"
              onClick={onFechar}
            >
              Fechar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
