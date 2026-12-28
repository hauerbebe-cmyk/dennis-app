/* Aktuelles Wetter für Köln von Open-Meteo (kostenlos, ohne Schlüssel, Daten CC BY 4.0) */
'use strict';
const WETTER = { 0: ['klar', 'sonnig'], 1: ['fast klar', 'fast sonnig'], 2: ['leicht bewölkt'], 3: ['bedeckt'], 45: ['Nebel'], 48: ['Nebel'], 51: ['etwas Niesel'], 53: ['Nieselregen'], 55: ['Nieselregen'], 56: ['Eisregen'], 57: ['Eisregen'], 61: ['leichter Regen'], 63: ['Regen'], 65: ['starker Regen'], 66: ['Eisregen'], 67: ['Eisregen'], 71: ['leichter Schnee'], 73: ['Schnee'], 75: ['viel Schnee'], 77: ['Schnee'], 80: ['Schauer'], 81: ['Schauer'], 82: ['starke Schauer'], 85: ['Schneeschauer'], 86: ['Schneeschauer'], 95: ['Gewitter'], 96: ['Gewitter'], 99: ['Gewitter'] };
const Wetter = {
  jetzt: null, // { grad, code, cover, wind, liegt, zeit }
  async hol() {
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=50.94&longitude=6.96&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,snow_depth&timezone=Europe%2FBerlin', r = await fetch(u); if (!r.ok) throw new Error('Wetter ' + r.status);
    const c = (await r.json()).current; if (!c || typeof c.temperature_2m !== 'number') throw new Error('Wetter leer'); this.jetzt = { grad: c.temperature_2m, code: c.weather_code || 0, cover: (c.cloud_cover || 0) / 100, wind: c.wind_speed_10m || 0, liegt: (c.snow_depth || 0) > .005 ? 1 : 0, zeit: Date.now() }; return this.jetzt;
  },
  text(w, tag) { const t = WETTER[w.code] || ['']; return Math.round(w.grad).toLocaleString('de-DE').replace(/^-?0$/, '0') + ' Grad' + (t[0] ? ', ' + (tag && t[1] || t[0]) : ''); },
  szene(w) { // Wettercode -> Regler der 3D-Welt
    const c = w.code, st = { 51: .25, 53: .35, 55: .5, 56: .4, 57: .5, 61: .5, 63: .75, 65: 1, 66: .5, 67: .8, 80: .6, 81: .8, 82: 1, 95: .9, 96: 1, 99: 1 }[c] || 0, sn = { 71: .5, 73: .8, 75: 1, 77: .6, 85: .7, 86: 1 }[c] || 0;
    return { cover: Math.max(w.cover, st || sn ? .85 : 0, c === 3 ? .9 : 0), regen: st, schnee: sn, liegt: w.liegt || (sn && w.grad <= 1 ? .8 : 0), nebel: c === 45 || c === 48 ? 1 : 0, blitz: c >= 95 ? 1 : 0, wind: w.wind };
  }
};
