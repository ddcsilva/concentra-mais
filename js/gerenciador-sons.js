class GerenciadorSons {
  constructor(botao) {
    this.sons = {};
    for (const [tipo, caminho] of Object.entries(CONFIGURACOES.caminhosSons)) {
      const som = new Audio(caminho);
      som.volume = tipo === "termino" ? 0.55 : 0.32;
      this.sons[tipo] = som;
    }

    this.ativos = true;
    botao.addEventListener("click", () => {
      this.ativos = !this.ativos;
      botao.setAttribute("aria-pressed", String(this.ativos));
      if (!this.ativos) this.atual?.pause();
    });
  }

  async tocar(tipo) {
    if (!this.ativos) return;
    this.atual?.pause();
    this.atual = this.sons[tipo];
    try {
      if (this.atual.currentTime > 0) this.atual.currentTime = 0;
      await this.atual.play();
    } catch (erro) {
      if (erro.name !== "AbortError") console.warn("Som indisponível", tipo);
    }
  }
}
