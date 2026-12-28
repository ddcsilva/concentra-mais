const { test, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");

const chave = "concentraMais_estatisticas";
const minuto = 60000;

test.beforeEach(async ({ page }) => {
  // 21h no Brasil já é o dia seguinte em UTC.
  await page.clock.install({ time: new Date("2026-05-11T21:00:00-03:00") });
  await page.clock.pauseAt(new Date("2026-05-11T21:01:00-03:00"));
});

async function concluirFoco(page) {
  await page.click("#iniciar-pausar");
  await page.clock.fastForward(25 * minuto);
  await expect(page.locator("#estado")).toHaveText("Concluído");
}

test("pausa, retoma com precisão e reinicia sem registrar foco parcial", async ({ page }) => {
  await page.goto("/");
  const tempo = page.getByRole("timer");
  await expect(tempo).toHaveText("25:00");
  await page.click("#iniciar-pausar");
  await expect(page.getByRole("button", { name: "Descanso Curto" })).toBeDisabled();
  await page.clock.fastForward(60500);
  await page.click("#iniciar-pausar");
  await page.clock.fastForward(2 * minuto);
  await expect(tempo).toHaveText("24:00");
  await page.getByText("Retomar").click();
  await page.clock.fastForward(500);
  await expect(tempo).toHaveText("23:59");
  await page.click("#iniciar-pausar");
  await page.click("#reiniciar");
  await expect(tempo).toHaveText("25:00");
  await page.click("#botao-estatisticas");
  await expect(page.locator("#total-sessoes")).toHaveText("0");
});

test("conclui no zero, permite repetir e conta apenas um dia ativo", async ({ page }) => {
  await page.goto("/");
  await concluirFoco(page);
  await expect(page.getByRole("timer")).toHaveText("00:00");
  await page.clock.fastForward(minuto);
  await concluirFoco(page);
  await page.reload();
  await page.click("#botao-estatisticas");
  await expect(page.locator("#sessoes-hoje")).toHaveText("2");
  await expect(page.locator("#tempo-hoje")).toHaveText("50 min");
  await expect(page.locator("#sequencia-atual")).toHaveText("1");
  await expect(page.locator("#grafico-semana li")).toHaveCount(7);
  await expect(page.locator("#grafico-semana li").last()).toContainText("2Seg");
});

test("pausas de 5 e 15 minutos não geram sessões", async ({ page }) => {
  await page.goto("/");
  for (const [nome, minutos] of [
    ["Descanso Curto", 5],
    ["Descanso Longo", 15],
  ]) {
    const modo = page.getByRole("button", { name: nome });
    await modo.click();
    await expect(modo).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("timer")).toHaveText(minutos === 5 ? "05:00" : "15:00");
    await page.click("#iniciar-pausar");
    await page.clock.fastForward(minutos * minuto);
    await expect(page.locator("#estado")).toHaveText("Concluído");
  }
  await page.click("#botao-estatisticas");
  await expect(page.locator("#total-sessoes")).toHaveText("0");
});

test("usa a data local de término e atualiza a virada do dia com o diálogo aberto", async ({ page }) => {
  await page.goto("/");
  await concluirFoco(page);
  await page.click("#botao-estatisticas");
  await page.clock.fastForward(160 * minuto);
  await expect(page.locator("#sessoes-hoje")).toHaveText("0");
  await expect(page.locator("#sequencia-atual")).toHaveText("1");
  await page.keyboard.press("Escape");
  await concluirFoco(page);
  await page.click("#botao-estatisticas");
  await expect(page.locator("#sequencia-atual")).toHaveText("2");
  await page.clock.fastForward(48 * 60 * minuto);
  await expect(page.locator("#sequencia-atual")).toHaveText("0");
  await expect(page.locator("#melhor-sequencia")).toHaveText("2");
});

test("um callback atrasado até amanhã não muda o dia da conclusão", async ({ page }) => {
  await page.goto("/");
  await page.click("#iniciar-pausar");
  await page.clock.fastForward(4 * 60 * minuto);
  await page.click("#botao-estatisticas");
  await expect(page.locator("#sessoes-hoje")).toHaveText("0");
  await expect(page.locator("#total-sessoes")).toHaveText("1");
  await expect(page.locator("#grafico-semana li").nth(5)).toContainText("1Seg");
});

test("recalcula o histórico anterior, exporta e só apaga após confirmação", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((chave) => {
    localStorage.setItem(
      chave,
      JSON.stringify({
        totalSessoes: 4,
        melhorSequencia: 4,
        sequenciaAtual: 4,
        historicoSemanal: {
          "2026-05-08": { sessoes: 3, tempo: 75 },
          "2026-05-09": { sessoes: 1, tempo: 25 },
        },
      }),
    );
  }, chave);
  await page.reload();
  await concluirFoco(page);
  await page.click("#botao-estatisticas");
  await expect(page.locator("#melhor-sequencia")).toHaveText("2");
  await expect(page.locator("#sequencia-atual")).toHaveText("1");
  const download = page.waitForEvent("download");
  await page.click("#exportar-dados");
  const dados = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(dados.totalSessoes).toBe(5);
  expect(dados.tempoTotalGeral).toBe(125);
  expect(dados.datasCompletas).toEqual(["2026-05-08", "2026-05-09", "2026-05-11"]);
  page.once("dialog", (dialogo) => dialogo.dismiss());
  await page.click("#resetar-estatisticas");
  await expect(page.locator("#total-sessoes")).toHaveText("5");
  page.once("dialog", (dialogo) => dialogo.accept());
  await page.click("#resetar-estatisticas");
  await expect(page.locator("#total-sessoes")).toHaveText("0");
  expect(await page.evaluate((chave) => localStorage.getItem(chave), chave)).toBeNull();
});

for (const falha of ["bloqueado", "corrompido"]) {
  test(`mantém uma sessão em memória com armazenamento ${falha}`, async ({ page }) => {
    if (falha === "bloqueado") {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new Error("Bloqueado");
          },
        });
      });
    } else {
      await page.addInitScript((chave) => localStorage.setItem(chave, "{"), chave);
    }
    await page.goto("/");
    await concluirFoco(page);
    await page.click("#botao-estatisticas");
    await expect(page.locator("#total-sessoes")).toHaveText("1");
    await expect(page.locator("#aviso-dados")).toContainText("temporários");
    if (falha === "corrompido") {
      expect(await page.evaluate((chave) => localStorage.getItem(chave), chave)).toBe("{");
    }
  });
}

test("diálogos pelo teclado e layout em tela estreita", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  for (const id of ["#info-icon", "#botao-estatisticas"]) {
    await page.locator(id).press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("dialog[open] .fechar")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator(id)).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("troca as seis faixas sem repetição e retoma a música após pausa", async ({ page }) => {
  await page.addInitScript(() => {
    window.reproducoes = [];
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args);
        this.addEventListener("playing", () => {
          if (this.currentSrc.includes("/sons/lofi/")) window.reproducoes.push(this.currentSrc);
        });
      }
    };
  });
  const faixas = new Set();
  page.on("request", (req) => {
    if (/\/sons\/lofi\/[^/]+\.mp3$/.test(req.url())) faixas.add(req.url());
  });
  await page.goto("/");
  expect(faixas.size).toBe(0);
  await page.click("#iniciar-pausar");
  await page.getByRole("switch").press("Space");
  for (let i = 1; i <= 6; i++) {
    if (i > 1) await page.click("#botao-shuffle");
    await expect.poll(() => page.evaluate(() => new Set(window.reproducoes).size)).toBe(i);
    expect(faixas.size).toBe(i);
  }
  await page.click("#iniciar-pausar");
  await expect(page.getByRole("switch")).toBeDisabled();
  const antes = await page.evaluate(() => window.reproducoes.length);
  await page.click("#iniciar-pausar");
  await expect(page.getByRole("switch")).toBeChecked();
  await expect.poll(() => page.evaluate(() => window.reproducoes.length)).toBeGreaterThan(antes);
});

test("solicita permissão apenas quando o usuário ativa o sino", async ({ page }) => {
  await page.addInitScript(() => {
    window.alertas = [];
    window.Notification = class {
      static permission = "default";
      static async requestPermission() {
        this.permission = "granted";
      }
      constructor(titulo, opcoes) {
        window.alertas.push(opcoes.body);
      }
      close() {}
    };
  });
  await page.goto("/");
  expect(await page.evaluate(() => Notification.permission)).toBe("default");
  await page.click("#notificacoes");
  await concluirFoco(page);
  expect(await page.evaluate(() => window.alertas)).toHaveLength(1);
  await page.click("#notificacoes");
  await concluirFoco(page);
  expect(await page.evaluate(() => window.alertas)).toHaveLength(1);
});

test("a falha na reprodução não bloqueia o relógio", async ({ page }) => {
  await page.route("**/sons/lofi/*.mp3", (route) => route.abort());
  await page.goto("/");
  await page.click("#iniciar-pausar");
  await page.getByRole("switch").press("Space");
  await expect(page.locator("#aviso")).toContainText("Não foi possível tocar");
  await expect(page.getByRole("switch")).not.toBeChecked();
  await expect(page.locator("#botao-shuffle")).toBeDisabled();
  await page.clock.fastForward(minuto);
  await expect(page.getByRole("timer")).toHaveText("24:00");
});

test("outra aba recebe as sessões e a limpeza do histórico", async ({ page, context }) => {
  const outra = await context.newPage();
  await page.goto("/");
  await outra.goto("/");
  await outra.click("#botao-estatisticas");
  await concluirFoco(page);
  await expect(outra.locator("#total-sessoes")).toHaveText("1");
  await page.click("#botao-estatisticas");
  page.once("dialog", (dialogo) => dialogo.accept());
  await page.click("#resetar-estatisticas");
  await expect(outra.locator("#total-sessoes")).toHaveText("0");
});

test("uma pausa imediata permite retomar ou reiniciar", async ({ page }) => {
  await page.goto("/");
  await page.click("#iniciar-pausar");
  await page.click("#iniciar-pausar");
  await expect(page.locator("#estado")).toHaveText("Pausado");
  await expect(page.locator("#reiniciar")).toBeEnabled();
  await page.click("#reiniciar");
  await expect(page.locator("#estado")).toHaveText("Pronto");
});

test("reproduz cada efeito do temporizador e respeita o controle de som", async ({ page }) => {
  await page.addInitScript(() => {
    window.efeitos = [];
    window.Audio = class extends Audio {
      // O navegador pode emitir "playing" mais de uma vez para uma única reprodução.
      async play() {
        await super.play();
        if (this.currentSrc.includes("/sons/alertas/")) window.efeitos.push(this.currentSrc.split("/").pop());
      }
    };
  });
  await page.goto("/");
  const efeitos = () => page.evaluate(() => window.efeitos);
  const som = page.getByRole("button", { name: "Sons do temporizador" });
  await page.click("#iniciar-pausar");
  await expect.poll(efeitos).toEqual(["open_001.wav"]);
  await page.click("#iniciar-pausar");
  await expect.poll(efeitos).toEqual(["open_001.wav", "close_001.wav"]);
  await som.click();
  await expect(som).toHaveAttribute("aria-pressed", "false");
  await page.click("#iniciar-pausar");
  await page.getByRole("switch").press("Space");
  await expect(page.locator("#botao-shuffle")).toBeEnabled();
  await som.click();
  await page.clock.fastForward(25 * minuto);
  await expect.poll(efeitos).toEqual(["open_001.wav", "close_001.wav", "confirmation_002.wav"]);
  await expect(page.locator("#resumo-hoje")).toHaveText("25 min");
});

test("um efeito bloqueado não interrompe a sessão", async ({ page }) => {
  await page.route("**/sons/alertas/*.wav", (route) => route.abort());
  await page.goto("/");
  await concluirFoco(page);
  await expect(page.locator("#resumo-hoje")).toHaveText("25 min");
});
