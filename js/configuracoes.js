const CONFIGURACOES = {
  tempos: {
    foco: 25 * 60,
    "descanso-curto": 5 * 60,
    "descanso-longo": 15 * 60,
  },
  frases: {
    foco: "Concentre-se no essencial.",
    "descanso-curto": "Recarregue suas energias.",
    "descanso-longo": "Aproveite a pausa para relaxar.",
  },
  caminhosSons: {
    iniciar: "sons/alertas/open_001.wav",
    pausar: "sons/alertas/close_001.wav",
    termino: "sons/alertas/confirmation_002.wav",
  },
  // Volumes relativos à faixa mais suave, medidos com EBU R128.
  musicas: [
    { titulo: "Calm Currents", caminho: "sons/lofi/calm-currents.mp3", volume: 0.319 },
    { titulo: "Tokyo Sunset", caminho: "sons/lofi/tokyo-sunset.mp3", volume: 0.338 },
    { titulo: "Lucid", caminho: "sons/lofi/lucid.mp3", volume: 0.186 },
    { titulo: "Peaceful Drift", caminho: "sons/lofi/peaceful-drift.mp3", volume: 0.35 },
    { titulo: "Waiting Around", caminho: "sons/lofi/waiting-around.mp3", volume: 0.199 },
    { titulo: "Down Time", caminho: "sons/lofi/down-time.mp3", volume: 0.192 },
  ],
};
