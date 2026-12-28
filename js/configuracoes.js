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
    iniciar: "sons/start.wav",
    pausar: "sons/pause.wav",
    termino: "sons/finish.mp3",
  },
  // Volumes relativos à faixa mais suave, medidos com EBU R128.
  musicas: [
    { caminho: "sons/lofi/calm-currents.mp3", volume: 0.319 },
    { caminho: "sons/lofi/tokyo-sunset.mp3", volume: 0.338 },
    { caminho: "sons/lofi/lucid.mp3", volume: 0.186 },
    { caminho: "sons/lofi/peaceful-drift.mp3", volume: 0.350 },
    { caminho: "sons/lofi/waiting-around.mp3", volume: 0.199 },
    { caminho: "sons/lofi/down-time.mp3", volume: 0.192 },
  ],
};
