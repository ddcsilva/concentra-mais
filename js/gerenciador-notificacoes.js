class GerenciadorNotificacoes {
  constructor(botao, avisar) {
    this.botao = botao;
    this.avisar = avisar;
    this.ativo = false;
    if (!window.isSecureContext || !window.Notification) return;
    botao.hidden = false;
    botao.addEventListener("click", () => this.alternar());
  }

  async alternar() {
    if (this.ativo) {
      this.ativo = false;
    } else {
      try {
        if (Notification.permission === "default") await Notification.requestPermission();
        this.ativo = Notification.permission === "granted";
      } catch {
        this.ativo = false;
      }
      if (!this.ativo) {
        this.avisar("Permita notificações nas configurações do navegador para receber alertas.");
        return;
      }
    }
    this.botao.setAttribute("aria-pressed", String(this.ativo));
    this.avisar(this.ativo ? "Notificações ativadas nesta aba." : "Notificações desativadas.");
  }

  notificar(mensagem) {
    if (!this.ativo) return;
    try {
      const alerta = new Notification("ConcentraMais", {
        body: mensagem,
        icon: "imagens/favicon.ico",
        tag: "concentraMais-fim",
      });
      setTimeout(() => alerta.close(), 5000);
    } catch {
      this.ativo = false;
      this.botao.setAttribute("aria-pressed", "false");
      this.avisar(mensagem + " O navegador não pôde exibir a notificação.");
    }
  }
}
