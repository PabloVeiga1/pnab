import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiShare2 } from "react-icons/fi";
import { isDesafioConcluido } from "./dadosDesafios.js";
import ModalCompartilharConquista from "./CompartilharConquista/ModalCompartilharConquista.jsx";

export default function BotaoDesafioPerfil({ perfil }) {
  const navigate = useNavigate();
  const concluido = isDesafioConcluido(perfil);
  const [modalCompartilharAberto, setModalCompartilharAberto] = useState(false);

  return (
    <div className="biografia-acoes-desafio">
      <button
        className={`biografia-desafio ${concluido ? "concluido" : ""}`}
        type="button"
        onClick={() => navigate(`/rotasordenadas/${perfil}/desafio`)}
      >
        {concluido ? "Desafio Concluído ✓" : "Desafio"}
      </button>

      {concluido && (
        <button
          className="biografia-compartilhar"
          type="button"
          onClick={() => setModalCompartilharAberto(true)}
        >
          <FiShare2 aria-hidden="true" />
          <span>Compartilhar conquista</span>
        </button>
      )}

      <ModalCompartilharConquista
        aberto={modalCompartilharAberto}
        perfilSlug={perfil}
        onFechar={() => setModalCompartilharAberto(false)}
      />
    </div>
  );
}
