class GerenciadorEstatisticas {
  static chave = "concentraMais_estatisticas";

  constructor() {
    this.historico = {};
    this.temporario = false;
    this.carregar();
  }

  // As chaves representam dias no calendário local, inclusive nas mudanças de fuso.
  chaveData(data) {
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${data.getFullYear()}-${mes}-${dia}`;
  }

  carregar() {
    if (this.temporario) return;
    try {
      const salvo = localStorage.getItem(GerenciadorEstatisticas.chave);
      const historico = salvo === null ? {} : JSON.parse(salvo).historicoSemanal;
      if (!historico || typeof historico !== "object" || Array.isArray(historico)) {
        throw new Error("Histórico inválido");
      }
      for (const [data, dia] of Object.entries(historico)) {
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
          this.chaveData(new Date(data + "T12:00:00")) !== data ||
          !Number.isSafeInteger(dia?.sessoes) ||
          dia.sessoes < 1 ||
          !Number.isFinite(dia.tempo) ||
          dia.tempo < 0
        ) {
          throw new Error("Registro diário inválido");
        }
      }
      this.historico = historico;
    } catch {
      // Não sobrescrever dados ilegíveis. O usuário ainda pode exportar ou resetar.
      this.temporario = true;
    }
  }

  salvar() {
    if (this.temporario) return;
    try {
      localStorage.setItem(GerenciadorEstatisticas.chave, JSON.stringify(this.resumo()));
    } catch {
      this.temporario = true;
    }
  }

  registrarSessaoCompleta(minutos, termino) {
    this.carregar();
    const chave = this.chaveData(termino);
    const dia = (this.historico[chave] ??= { sessoes: 0, tempo: 0 });
    dia.sessoes++;
    dia.tempo += minutos;
    this.salvar();
  }

  resumo(agora = new Date()) {
    // A versão original já guardava todos os dias em historicoSemanal.
    // Recalcular pelos dias ativos também corrige as sequências antigas.
    const datas = Object.keys(this.historico).sort();
    let totalSessoes = 0;
    let tempoTotalGeral = 0;
    let sequencia = 0;
    let melhorSequencia = 0;
    let anterior;
    for (const data of datas) {
      const dia = this.historico[data];
      totalSessoes += dia.sessoes;
      tempoTotalGeral += dia.tempo;
      // Comparar datas civis sem depender da duração do dia no horário de verão.
      const numeroDia = Date.parse(data) / 86400000;
      sequencia = numeroDia === anterior + 1 ? sequencia + 1 : 1;
      melhorSequencia = Math.max(melhorSequencia, sequencia);
      anterior = numeroDia;
    }

    const hoje = this.chaveData(agora);
    const diferenca = Date.parse(hoje) / 86400000 - anterior;
    return {
      sessoesHoje: this.historico[hoje]?.sessoes ?? 0,
      tempoTotalHoje: this.historico[hoje]?.tempo ?? 0,
      sequenciaAtual: diferenca === 0 || diferenca === 1 ? sequencia : 0,
      melhorSequencia,
      totalSessoes,
      tempoTotalGeral,
      ultimaData: agora.toDateString(),
      historicoSemanal: this.historico,
      datasCompletas: datas,
    };
  }

  obterEstatisticasSemana(hoje = new Date()) {
    const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    return Array.from({ length: 7 }, (_, indice) => {
      const data = new Date(hoje);
      data.setDate(data.getDate() - 6 + indice);
      const chave = this.chaveData(data);
      return {
        data: chave,
        diaSemana: dias[data.getDay()],
        sessoes: this.historico[chave]?.sessoes ?? 0,
        tempo: this.historico[chave]?.tempo ?? 0,
      };
    });
  }

  resetarEstatisticas() {
    this.historico = {};
    this.temporario = false;
    try {
      localStorage.removeItem(GerenciadorEstatisticas.chave);
    } catch {
      this.temporario = true;
    }
  }

  exportarDados() {
    this.carregar();
    return { ...this.resumo(), dataExportacao: new Date().toISOString() };
  }
}
