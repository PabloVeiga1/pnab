import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiAward,
  FiCheck,
  FiEdit2,
  FiLock,
  FiMapPin,
} from 'react-icons/fi';
import bannerGraciliano from '../../../identidade_visual/banners/banner_graciliano.png';
import { AVATARS } from '../../componentes/FluxoDeBoasVindas/DadosAvatares';
import OnboardingFlow from '../../componentes/FluxoDeBoasVindas/FluxoDeBoasVindas';
import { useMonumentos } from '../../dados/usarMonumentos';
import {
  dadosDesafios,
  obterDesafiosConcluidos,
} from '../InformacoesHomenageados/dadosDesafios';
import { obterPerfil } from '../InformacoesHomenageados/dadosPerfisHomenageados';
import './Perfil.css';

const ORDEM_COLECAO = ['graci', 'paulo', 'aurelio', 'ledo', 'jorge', 'nise'];

export default function Perfil() {
  const navigate = useNavigate();
  const { monumentos } = useMonumentos();

  const [avatarId, setAvatarId] = useState(
    () => localStorage.getItem('caminho_bronze_avatar') || 'mic'
  );
  const [apelido, setApelido] = useState(
    () => (localStorage.getItem('caminho_bronze_apelido') || '').trim()
  );
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [medalhaSelecionada, setMedalhaSelecionada] = useState(null);

  const avatarObj = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  const totalMonumentos = monumentos.length;
  const descobertasCount = monumentos.filter(
    (m) => m.status === 'encontrado'
  ).length;

  const desafiosConcluidos = obterDesafiosConcluidos();
  const totalDesafios = ORDEM_COLECAO.length;
  const concluidasCount = desafiosConcluidos.length;
  const medalhasCount = concluidasCount;
  const tudoConcluido = totalDesafios > 0 && concluidasCount === totalDesafios;

  const handleEdicaoConcluida = (dadosAtualizados) => {
    const novoAvatar =
      dadosAtualizados?.avatar ||
      localStorage.getItem('caminho_bronze_avatar') ||
      'mic';
    const novoApelido = (
      dadosAtualizados?.nickname ??
      localStorage.getItem('caminho_bronze_apelido') ??
      ''
    ).trim();

    setAvatarId(novoAvatar);
    setApelido(novoApelido);
    setEditandoPerfil(false);
  };

  const handleAbrirMedalha = (slug) => {
    const desafio = dadosDesafios[slug];
    const perfilInfo = obterPerfil(slug);
    if (!desafio || !perfilInfo) return;

    const concluido = desafiosConcluidos.includes(slug);
    const monumento = monumentos.find((m) => m.id === perfilInfo.idMonumento);
    const descoberto = monumento?.status === 'encontrado';

    setMedalhaSelecionada({
      slug,
      concluido,
      descoberto,
      perfilInfo,
      recompensa: desafio.recompensa,
    });
  };

  return (
    <div className="perfil-page">
      {/* Cabeçalho com Banner */}
      <div
        className="perfil-hero"
        style={{ backgroundImage: `url(${bannerGraciliano})` }}
      >
        <div className="perfil-hero-topbar">
          <button
            type="button"
            className="perfil-back-btn"
            onClick={() => navigate('/')}
            aria-label="Voltar para o mapa"
          >
            <FiArrowLeft size={20} />
          </button>

          <div
            className={`perfil-status-pill ${tudoConcluido ? 'completo' : ''}`}
            title={
              tudoConcluido
                ? 'Todas as estátuas concluídas'
                : 'Jornada em andamento'
            }
            aria-label={
              tudoConcluido
                ? 'Todas as estátuas concluídas'
                : 'Jornada em andamento'
            }
          >
            {tudoConcluido ? <FiCheck size={15} /> : <FiLock size={14} />}
          </div>
        </div>
      </div>

      {/* Cartão de Identidade (Avatar + Apelido + Botão Editar) */}
      <section className="perfil-identidade-row">
        <div className="perfil-avatar-ring">
          <div className="perfil-avatar-inner">{avatarObj.renderIcon()}</div>
        </div>

        <div className="perfil-info-card">
          <div className="perfil-info-texto">
            <h1 className="perfil-apelido">{apelido || 'Apelido'}</h1>
            <p className="perfil-subtitulo">Aluno • Explorador</p>
          </div>

          <button
            type="button"
            className="perfil-edit-btn"
            onClick={() => setEditandoPerfil(true)}
            aria-label="Editar avatar e apelido"
            title="Editar avatar e apelido"
          >
            <FiEdit2 size={17} />
          </button>
        </div>
      </section>

      <main className="perfil-conteudo">
        {/* Seção Progresso */}
        <section className="perfil-secao" aria-labelledby="perfil-progresso-titulo">
          <div className="perfil-secao-topo">
            <h2 id="perfil-progresso-titulo" className="perfil-secao-titulo">
              Progresso
            </h2>

            <div
              className="perfil-progresso-pills"
              aria-label={`${concluidasCount} de ${totalDesafios} estátuas concluídas`}
            >
              {ORDEM_COLECAO.map((slug, idx) => {
                const ativa = idx < concluidasCount;
                return (
                  <span
                    key={slug}
                    className={`perfil-progresso-pill ${ativa ? 'ativa' : ''}`}
                  />
                );
              })}
            </div>
          </div>

          <div className="perfil-stats-grid">
            <div className="perfil-stat-card">
              <FiMapPin className="perfil-stat-icone" aria-hidden="true" />
              <strong className="perfil-stat-valor">
                {descobertasCount}/{totalMonumentos}
              </strong>
              <span className="perfil-stat-label">Descobertas</span>
            </div>

            <div className="perfil-stat-card">
              <FiCheck className="perfil-stat-icone" aria-hidden="true" />
              <strong className="perfil-stat-valor">
                {concluidasCount}/{totalDesafios}
              </strong>
              <span className="perfil-stat-label">Concluídas</span>
            </div>

            <div className="perfil-stat-card">
              <FiAward className="perfil-stat-icone" aria-hidden="true" />
              <strong className="perfil-stat-valor">
                {medalhasCount}/{totalDesafios}
              </strong>
              <span className="perfil-stat-label">Medalhas</span>
            </div>
          </div>
        </section>

        {/* Seção Coleção */}
        <section className="perfil-secao" aria-labelledby="perfil-colecao-titulo">
          <h2 id="perfil-colecao-titulo" className="perfil-secao-titulo">
            Coleção
          </h2>

          <div className="perfil-colecao-grid">
            {ORDEM_COLECAO.map((slug) => {
              const desafio = dadosDesafios[slug];
              if (!desafio) return null;

              const desbloqueada = desafiosConcluidos.includes(slug);
              const tituloMedalha = desbloqueada
                ? desafio.recompensa.titulo
                : '???';

              return (
                <button
                  key={slug}
                  type="button"
                  className={`perfil-medalha-card ${
                    desbloqueada ? 'desbloqueada' : 'bloqueada'
                  }`}
                  onClick={() => handleAbrirMedalha(slug)}
                  aria-label={
                    desbloqueada
                      ? `Medalha ${desafio.recompensa.titulo}`
                      : 'Medalha bloqueada'
                  }
                >
                  <div className="perfil-medalha-icone">
                    <img
                      src={desafio.recompensa.icone}
                      alt={tituloMedalha}
                      draggable="false"
                    />
                  </div>
                  <span className="perfil-medalha-titulo">{tituloMedalha}</span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Editor de Avatar e Apelido */}
      {editandoPerfil && (
        <OnboardingFlow
          initialStage="avatar"
          onComplete={handleEdicaoConcluida}
        />
      )}

      {/* Modal de Detalhes da Medalha */}
      {medalhaSelecionada && (
        <div
          className="perfil-modal-overlay"
          onClick={() => setMedalhaSelecionada(null)}
        >
          <div
            className="perfil-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="perfil-modal-titulo"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="perfil-modal-icone">
              <img
                src={medalhaSelecionada.recompensa.icone}
                alt={
                  medalhaSelecionada.concluido
                    ? medalhaSelecionada.recompensa.titulo
                    : 'Medalha bloqueada'
                }
              />
            </div>

            <h3 id="perfil-modal-titulo" className="perfil-modal-titulo">
              {medalhaSelecionada.concluido
                ? medalhaSelecionada.recompensa.titulo
                : 'Medalha Bloqueada'}
            </h3>

            <p className="perfil-modal-descricao">
              {medalhaSelecionada.concluido
                ? medalhaSelecionada.recompensa.conquista
                : medalhaSelecionada.descoberto
                  ? `Conclua o desafio de ${medalhaSelecionada.perfilInfo.nome} para desbloquear esta medalha.`
                  : `Descubra a estátua de ${medalhaSelecionada.perfilInfo.nome} no mapa e conclua seu desafio para desbloquear.`}
            </p>

            <div className="perfil-modal-acoes">
              {!medalhaSelecionada.concluido && medalhaSelecionada.descoberto && (
                <button
                  type="button"
                  className="perfil-modal-btn-primario"
                  onClick={() =>
                    navigate(`/rotasordenadas/${medalhaSelecionada.slug}/desafio`)
                  }
                >
                  Ir para o desafio
                </button>
              )}
              <button
                type="button"
                className="perfil-modal-btn-secundario"
                onClick={() => setMedalhaSelecionada(null)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
