// Deportes y ligas que se pueden elegir en Mis equipos (js/equipos.js, js/equipos-menu.js).
// Para agregar una liga: una línea más en `ligas`, con el código que usa ESPN (lo que va en la dirección
//   https://site.api.espn.com/apis/site/v2/sports/<espn>/<id>/teams ) y su nombre. Para un deporte nuevo:
//   un bloque más, con `clave` (el nombre del deporte está en i18n.js, textos.deportes.<clave>) y `espn`
//   (el deporte en la dirección de ESPN). Los nombres de ligas y equipos se muestran tal como los da ESPN.
// The sports and leagues offered in "My teams". Add a league = one more line with ESPN's code and name.
window.LIGAS_EQUIPOS = [
  { clave: 'futbol', espn: 'soccer', ligas: [
    { id: 'chi.1', nombre: 'Chilean Primera División', corto: 'Primera' },
    { id: 'arg.1', nombre: 'Argentine Liga Profesional', corto: 'Liga Profesional' },
    { id: 'mex.1', nombre: 'Mexican Liga BBVA MX', corto: 'Liga MX' },
    { id: 'bra.1', nombre: 'Brazilian Serie A', corto: 'Brasileirão' },
    { id: 'esp.1', nombre: 'Spanish LALIGA', corto: 'LALIGA' },
    { id: 'eng.1', nombre: 'English Premier League', corto: 'Premier League' },
    { id: 'ita.1', nombre: 'Italian Serie A', corto: 'Serie A' },
    { id: 'ger.1', nombre: 'German Bundesliga', corto: 'Bundesliga' },
    { id: 'fra.1', nombre: 'French Ligue 1', corto: 'Ligue 1' },
    { id: 'conmebol.libertadores', nombre: 'CONMEBOL Libertadores', corto: 'Libertadores' },
    { id: 'uefa.champions', nombre: 'UEFA Champions League', corto: 'Champions League' },
    { id: 'usa.1', nombre: 'Major League Soccer', corto: 'MLS' }
  ] },
  { clave: 'baloncesto', espn: 'basketball', ligas: [
    { id: 'nba', nombre: 'NBA', corto: 'NBA' }
  ] },
  { clave: 'americano', espn: 'football', ligas: [
    { id: 'nfl', nombre: 'NFL', corto: 'NFL' }
  ] },
  { clave: 'beisbol', espn: 'baseball', ligas: [
    { id: 'mlb', nombre: 'MLB', corto: 'MLB' }
  ] },
  { clave: 'hockey', espn: 'hockey', ligas: [
    { id: 'nhl', nombre: 'NHL', corto: 'NHL' }
  ] }
];
