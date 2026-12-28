class Utilitarios {
  static formatarTempo(segundos) {
    return [Math.floor(segundos / 60), segundos % 60]
      .map((parte) => String(parte).padStart(2, "0"))
      .join(":");
  }

  static formatarMinutos(minutos) {
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    if (!horas) return `${resto} min`;
    return resto ? `${horas} h ${resto} min` : `${horas} h`;
  }
}
