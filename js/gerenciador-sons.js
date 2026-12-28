class GerenciadorSons {
  constructor() {
    this.sons = {};
    for (const [tipo, caminho] of Object.entries(CONFIGURACOES.caminhosSons)) {
      this.sons[tipo] = new Audio(caminho);
    }
  }

  async tocar(tipo) {
    const som = this.sons[tipo];
    try {
      som.currentTime = 0;
      await som.play();
    } catch (erro) {
      if (erro.name !== "AbortError") console.warn("Som indisponível", tipo);
    }
  }
}
