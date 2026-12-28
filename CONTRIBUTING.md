# Contributing / Cómo colaborar

**English** · [Español](#español)

Thanks for helping! Bug reports, new clock styles, translations, new ambiences and testing on other Samsung TV models are all welcome.

1. Fork the repository and create a branch (`feature/my-clock`, `fix/menu-focus`…).
2. Preview your change on your PC: `node tools/serve.js` → http://localhost:5180 (arrow keys, Enter and Esc act as the remote).
3. If you can, test it on a real TV with `tools/deploy.ps1` and tell us the model and year in the pull request.
4. Open a pull request describing what changes and, for visual changes, add a screenshot (`node tools/screenshots.js`).

Guidelines:
- **The TV runs an old browser (Chromium 85 on Tizen 6.5, 69 on Tizen 5.5 and 56 on Tizen 4.0).** Avoid newer CSS/JS: no `inset`, `aspect-ratio`, `:is()`, optional chaining `?.` or `??`. Plain ES5/ES2017 like the existing code.
- No build step and no dependencies: plain HTML, CSS and JavaScript in `ambiente/`.
- Every visible text goes in `ambiente/js/i18n.js` in **every** language (es, en, it, fr, de, ja, ko, zh; at least Spanish and English, and say which ones you couldn't do). Run `node tools/check-menu.js` to check the menu still fits in all of them.
- Do not commit videos, photos or music you don't have the right to redistribute.
- Remove personal data (IP addresses, certificates, passwords) before committing.
- Each release updates the README and the wiki.

---

## Español

¡Gracias por ayudar! Son bienvenidos reportes de errores, nuevos estilos de reloj, traducciones, nuevos ambientes y pruebas en otros modelos de TV Samsung.

1. Haz un fork del repositorio y crea una rama (`feature/mi-reloj`, `fix/foco-menu`…).
2. Prueba el cambio en tu PC: `node tools/serve.js` → http://localhost:5180 (las flechas, Enter y Esc hacen de control remoto).
3. Si puedes, pruébalo en una TV real con `tools/deploy.ps1` e indica el modelo y año en el pull request.
4. Abre un pull request explicando qué cambia y, si es visual, agrega una captura (`node tools/screenshots.js`).

Pautas:
- **La TV usa un navegador antiguo (Chromium 85 en Tizen 6.5, 69 en Tizen 5.5 y 56 en Tizen 4.0).** Evita CSS/JS recientes: nada de `inset`, `aspect-ratio`, `:is()`, ni `?.` o `??`. JavaScript simple como el del proyecto.
- Sin compilación ni dependencias: HTML, CSS y JavaScript directos en `ambiente/`.
- Todo texto visible va en `ambiente/js/i18n.js` en **todos** los idiomas (es, en, it, fr, de, ja, ko, zh; al menos español e inglés, y avisa de cuáles no pudiste hacer). Corre `node tools/check-menu.js` para comprobar que el menú sigue cabiendo en todos.
- No subas videos, fotos ni música que no puedas redistribuir.
- Quita datos personales (IPs, certificados, contraseñas) antes de hacer commit.
- Cada versión actualiza el README y la wiki.
