class ControladorInterface {
  constructor() {
    this.modos = document.querySelectorAll(".modos button");
    this.iniciar = document.querySelector("#iniciar-pausar");
    this.reiniciar = document.querySelector("#reiniciar");
    this.musica = document.querySelector("#alternancia-musica");
    this.shuffle = document.querySelector("#botao-shuffle");
    this.estatisticas = document.querySelector("#modal-estatisticas");
    this.tempo = document.querySelector("#temporizador");
    this.progresso = document.querySelector("#circulo-progresso");

    document.querySelector("#info-icon").addEventListener("click", () => {
      document.querySelector("#modal-explicacao").showModal();
    });
    for (const modal of document.querySelectorAll("dialog")) {
      modal.querySelector(".fechar").addEventListener("click", () => modal.close());
      modal.addEventListener("click", (evento) => {
        if (evento.target !== modal) return;
        const { left, right, top, bottom } = modal.getBoundingClientRect();
        const { clientX: x, clientY: y } = evento;
        if (x < left || x > right || y < top || y > bottom) modal.close();
      });
    }
  }

  atualizarTempo(segundos, total) {
    const tempo = Utilitarios.formatarTempo(segundos);
    this.tempo.textContent = tempo;
    this.progresso.style.strokeDashoffset = (100 * segundos) / total;
    this.progresso.classList.toggle("inicio", segundos === total);
    document.title = `${tempo} · ConcentraMais`;
  }

  atualizarControles(temporizador) {
    const { rodando, modo, restanteMs, pausado } = temporizador;
    const concluido = restanteMs === 0;
    const estadoRodando = modo === "foco" ? "Em foco" : "Em pausa";
    document.documentElement.dataset.modo = modo;
    for (const botao of this.modos) {
      botao.setAttribute("aria-pressed", String(botao.dataset.modo === modo));
      botao.disabled = rodando;
    }
    this.iniciar.querySelector("span").textContent = rodando ? "Pausar" : pausado ? "Retomar" : "Iniciar";
    document
      .querySelector("#icone-iniciar")
      .setAttribute("d", rodando ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M6 4v16l13-8z");
    document.querySelector("#estado").textContent = rodando
      ? estadoRodando
      : concluido
        ? "Concluído"
        : pausado
          ? "Pausado"
          : "Pronto";
    this.reiniciar.disabled = !pausado && !concluido;
    this.musica.disabled = !rodando;
    if (!rodando) this.musica.checked = false;
    this.shuffle.disabled = !this.musica.checked;
  }

  mostrarFaixa(faixa) {
    document.querySelector("#faixa").textContent = `${faixa.titulo} · HoliznaCC0`;
  }

  avisar(texto) {
    document.querySelector("#aviso").textContent = texto;
  }

  mostrarEstatisticas(dados, semana, temporario) {
    const formatar = Utilitarios.formatarMinutos;
    document.querySelector("#aviso-dados").textContent = temporario
      ? "Histórico indisponível. Os dados desta aba são temporários. Exporte antes de sair."
      : "";
    document.querySelector("#sessoes-hoje").textContent = dados.sessoesHoje;
    const tempoHoje = formatar(dados.tempoTotalHoje);
    document.querySelector("#tempo-hoje").textContent = tempoHoje;
    document.querySelector("#resumo-hoje").textContent = tempoHoje;
    document.querySelector("#sequencia-atual").textContent = dados.sequenciaAtual;
    document.querySelector("#total-sessoes").textContent = dados.totalSessoes;
    document.querySelector("#tempo-total").textContent = formatar(dados.tempoTotalGeral);
    document.querySelector("#melhor-sequencia").textContent = dados.melhorSequencia;
    document.querySelector("#dias-ativos").textContent = dados.datasCompletas.length;

    const grafico = document.querySelector("#grafico-semana");
    const maximo = Math.max(1, ...semana.map((dia) => dia.sessoes));
    grafico.replaceChildren();
    for (const dia of semana) {
      const item = document.createElement("li");
      const barra = document.createElement("span");
      barra.style.height = `${(dia.sessoes / maximo) * 64}px`;
      item.title = `${dia.data} · ${formatar(dia.tempo)}`;
      item.append(String(dia.sessoes), barra, dia.diaSemana);
      grafico.append(item);
    }
  }
}
