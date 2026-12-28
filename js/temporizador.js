class Temporizador {
  constructor(aoAtualizar, aoCompletar) {
    this.aoAtualizar = aoAtualizar;
    this.aoCompletar = aoCompletar;
    this.reiniciar("foco");
  }

  get rodando() {
    return this.fim != null;
  }

  iniciar() {
    if (this.rodando) return;
    if (this.restanteMs === 0) this.reiniciar();
    this.pausado = false;
    this.fim = Date.now() + this.restanteMs;
    this.atualizar();
  }

  pausar() {
    if (!this.rodando) return;
    this.atualizar();
    this.pausado = this.restanteMs > 0;
    this.parar();
  }

  parar() {
    clearTimeout(this.agendamento);
    this.fim = null;
  }

  reiniciar(modo = this.modo) {
    this.parar();
    this.pausado = false;
    this.modo = modo;
    this.duracao = CONFIGURACOES.tempos[modo];
    this.restanteMs = this.duracao * 1000;
    this.aoAtualizar(this.duracao, this.duracao);
  }

  atualizar() {
    if (!this.rodando) return;
    clearTimeout(this.agendamento);
    // Abas em segundo plano podem atrasar ou agrupar os callbacks.
    this.restanteMs = Math.max(0, Math.min(this.fim - Date.now(), this.restanteMs));
    this.aoAtualizar(Math.ceil(this.restanteMs / 1000), this.duracao);
    if (this.restanteMs === 0) {
      const termino = new Date(this.fim);
      this.parar();
      this.aoCompletar(this.modo, termino);
      return;
    }
    this.agendamento = setTimeout(() => this.atualizar(), this.restanteMs % 1000 || 1000);
  }
}
