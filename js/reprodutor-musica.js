class ReprodutorMusica {
  constructor(aoFalhar) {
    this.aoFalhar = aoFalhar;
    this.faixas = CONFIGURACOES.caminhosMusicas;
    this.audio = new Audio();
    this.audio.preload = "none";
    this.audio.loop = true;
    this.audio.volume = 0.35;
    this.audio.src = this.faixas[0];
    this.restantes = this.faixas.slice(1);
    this.atual = this.faixas[0];
    this.tentativa = 0;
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
    this.atual = this.restantes.splice(indice, 1)[0];
    this.audio.src = this.atual;
    this.tocar();
  }
}
