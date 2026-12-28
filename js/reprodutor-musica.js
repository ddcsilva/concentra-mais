class ReprodutorMusica {
  constructor(aoFalhar) {
    this.aoFalhar = aoFalhar;
    this.faixas = CONFIGURACOES.musicas;
    this.audio = new Audio();
    this.tentativa = 0;
    this.audio.preload = "none";
    this.audio.loop = true;
    this.selecionar(this.faixas[0]);
    this.restantes = this.faixas.slice(1);
  }

  selecionar(faixa) {
    this.atual = faixa;
    this.audio.volume = faixa.volume;
    this.audio.src = faixa.caminho;
  }

  async tocar() {
    const tentativa = ++this.tentativa;
    try {
      await this.audio.play();
    } catch {
      if (tentativa === this.tentativa) this.aoFalhar();
    }
  }

  pausar() {
    this.tentativa++;
    this.audio.pause();
  }

  parar() {
    this.pausar();
    this.audio.currentTime = 0;
  }

  trocarMusicaAleatoria() {
    if (this.faixas.length < 2) return;
    if (!this.restantes.length) {
      this.restantes = this.faixas.filter((faixa) => faixa !== this.atual);
    }
    const indice = Math.floor(Math.random() * this.restantes.length);
    this.selecionar(this.restantes.splice(indice, 1)[0]);
    this.tocar();
  }
}
