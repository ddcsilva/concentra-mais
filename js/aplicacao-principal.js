class ConcentraMais {
  constructor() {
    this.tela = new ControladorInterface();
    this.musicaAtiva = false;
    this.sons = new GerenciadorSons(document.querySelector("#sons-temporizador"));
    this.dados = new GerenciadorEstatisticas();
    this.notificacoes = new GerenciadorNotificacoes(document.querySelector("#notificacoes"), (mensagem) =>
      this.tela.avisar(mensagem),
    );
    this.musica = new ReprodutorMusica(() => {
      this.tela.musica.checked = false;
      this.tela.shuffle.disabled = true;
      this.tela.avisar("Não foi possível tocar a música. Tente novamente.");
    });
    this.tela.mostrarFaixa(this.musica.atual);
    this.timer = new Temporizador(
      (segundos, total) => this.tela.atualizarTempo(segundos, total),
      (modo, termino) => this.concluir(modo, termino),
    );
    this.registrarEventos();
    this.mostrarModo();
    this.atualizarData();
  }

  registrarEventos() {
    for (const botao of this.tela.modos) {
      botao.addEventListener("click", () => {
        if (botao.dataset.modo !== this.timer.modo) this.reiniciar(botao.dataset.modo);
      });
    }
    this.tela.iniciar.addEventListener("click", () => this.alternarTimer());
    this.tela.reiniciar.addEventListener("click", () => this.reiniciar());
    this.tela.musica.addEventListener("change", () => {
      this.tela.shuffle.disabled = !this.tela.musica.checked;
      if (this.tela.musica.checked) this.musica.tocar();
      else this.musica.pausar();
    });
    this.tela.shuffle.addEventListener("click", () => {
      this.musica.trocarMusicaAleatoria();
      this.tela.mostrarFaixa(this.musica.atual);
    });
    document.querySelector("#botao-estatisticas").addEventListener("click", () => {
      this.atualizarEstatisticas();
      this.tela.estatisticas.showModal();
    });
    document.querySelector("#exportar-dados").addEventListener("click", () => this.exportar());
    document.querySelector("#resetar-estatisticas").addEventListener("click", () => {
      if (confirm("Apagar todas as estatísticas de foco deste navegador? Esta ação não pode ser desfeita.")) {
        this.dados.resetarEstatisticas();
        this.atualizarEstatisticas();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.timer.atualizar();
        this.atualizarData();
      }
    });
    window.addEventListener("storage", (evento) => {
      if (evento.key === null || evento.key === GerenciadorEstatisticas.chave) this.atualizarEstatisticas();
    });
  }

  atualizarData() {
    const agora = new Date();
    document.querySelector("#ano-atual").textContent = agora.getFullYear();
    this.atualizarEstatisticas();
    const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
    clearTimeout(this.virada);
    this.virada = setTimeout(() => this.atualizarData(), amanha - agora);
  }

  mostrarModo() {
    this.tela.atualizarControles(this.timer);
    this.tela.avisar(CONFIGURACOES.frases[this.timer.modo]);
  }

  reiniciar(modo) {
    this.timer.reiniciar(modo);
    this.musica.parar();
    this.musicaAtiva = false;
    this.mostrarModo();
  }

  alternarTimer() {
    if (this.timer.rodando) {
      this.timer.pausar();
      if (!this.timer.restanteMs) return; // O prazo venceu durante o clique.
      this.musicaAtiva = this.tela.musica.checked;
      this.musica.pausar();
      this.sons.tocar("pausar");
      this.tela.atualizarControles(this.timer);
      this.tela.avisar("Contagem pausada.");
    } else {
      this.timer.iniciar();
      this.sons.tocar("iniciar");
      if (this.musicaAtiva) {
        this.tela.musica.checked = true;
        this.musica.tocar();
      }
      this.tela.atualizarControles(this.timer);
      this.tela.avisar(CONFIGURACOES.frases[this.timer.modo]);
    }
  }

  concluir(modo, termino) {
    this.musica.parar();
    this.musicaAtiva = false;
    this.tela.atualizarControles(this.timer);
    this.sons.tocar("termino");
    let mensagem = "Descanso concluído. Hora de voltar ao foco!";
    if (modo === "foco") {
      this.dados.registrarSessaoCompleta(this.timer.duracao / 60, termino);
      this.atualizarEstatisticas();
      mensagem = "Sessão de foco concluída. Hora de descansar!";
      if (this.dados.temporario) mensagem += " Dados salvos apenas nesta aba.";
    }
    this.tela.avisar(mensagem);
    this.notificacoes.notificar(mensagem);
  }

  atualizarEstatisticas() {
    this.dados.carregar();
    this.tela.mostrarEstatisticas(
      this.dados.resumo(),
      this.dados.obterEstatisticasSemana(),
      this.dados.temporario,
    );
  }

  exportar() {
    const dados = this.dados.exportarDados();
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `concentraMais_estatisticas_${this.dados.chaveData(new Date())}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}

new ConcentraMais();
