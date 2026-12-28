"""Smoke test against Apple's safaridriver, using the W3C WebDriver protocol."""

import json
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def request(path, payload=None, method="POST"):
    data = json.dumps(payload).encode() if payload is not None else None
    req = Request("http://127.0.0.1:4444" + path, data=data, method=method,
                  headers={"Content-Type": "application/json"})
    try:
        with urlopen(req, timeout=45) as response:
            return json.load(response)["value"]
    except HTTPError as error:
        raise RuntimeError(error.read().decode()) from error


def script(source):
    return request(session + "/execute/sync", {"script": source, "args": []})


def click(selector):
    element = request(session + "/element", {"using": "css selector", "value": selector})
    key = element["element-6066-11e4-a52e-4f735466cecf"]
    request(session + "/element/" + key + "/click", {})


def text(selector):
    return script(f"return document.querySelector('{selector}').textContent.trim()")


def wait_for(selector, expected):
    for _ in range(40):
        if text(selector) == expected:
            return
        time.sleep(0.25)
    raise AssertionError((selector, expected, text(selector)))


if __name__ == "__main__":
    result = request("/session", {"capabilities": {"alwaysMatch": {"browserName": "Safari"}}})
    session = "/session/" + result["sessionId"]
    try:
        print(result["capabilities"])
        request(session + "/url", {"url": "http://127.0.0.1:8185/"})
        wait_for("#temporizador", "25:00")
        script("""
          window.cues = [];
          const play = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = async function () {
            const file = this.src.split("/").pop();
            try {
              await play.call(this);
              window.cues.push(file);
            } catch (error) {
              window.cues.push(error.name + " " + file);
              throw error;
            }
          };
        """)
        click('[data-modo="descanso-longo"]')
        wait_for("#temporizador", "15:00")
        click('[data-modo="descanso-curto"]')
        wait_for("#temporizador", "05:00")
        click("#iniciar-pausar")
        time.sleep(1.3)
        click("#iniciar-pausar")
        paused = text("#temporizador")
        time.sleep(1.1)
        assert paused != "05:00" and text("#temporizador") == paused
        click("#iniciar-pausar")
        time.sleep(1.3)
        click("#iniciar-pausar")
        assert text("#temporizador") != paused
        click("#reiniciar")
        wait_for("#temporizador", "05:00")
        print("PASS modes, countdown, pause, resume and reset")

        # Shorten focus only in this isolated browser session.
        script("CONFIGURACOES.tempos.foco = 2")
        click('[data-modo="foco"]')
        click("#iniciar-pausar")
        wait_for("#estado", "Concluído")
        wait_for("#temporizador", "00:00")
        for _ in range(20):
            cues = script("return window.cues")
            if len(cues) >= 6:
                break
            time.sleep(0.25)
        assert cues == ["open_001.wav", "close_001.wav"] * 2 + [
            "open_001.wav", "confirmation_002.wav"
        ], cues
        print("PASS timer sound playback", cues)
        request(session + "/refresh", {})
        click("#botao-estatisticas")
        wait_for("#sessoes-hoje", "1")
        assert script("return document.querySelectorAll('#grafico-semana li').length") == 7
        click("#modal-estatisticas .fechar")
        click("#info-icon")
        assert script("return document.querySelector('#modal-explicacao').open")
        click("#modal-explicacao .fechar")
        print("PASS completion, persisted history, weekly chart and dialogs")
    finally:
        request(session, method="DELETE")
