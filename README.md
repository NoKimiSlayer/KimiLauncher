# Kimi Launcher

Launcher del servidor de Minecraft **Chamosafío**. Inicias sesión con tu cuenta de Microsoft, eliges
la RAM y presionas **Iniciar**: el launcher descarga los mods que hacen falta y abre el juego listo
para entrar al servidor.

> Basado en **[Helios Launcher](https://github.com/dscalzi/HeliosLauncher)** de Daniel D. Scalzi,
> bajo licencia MIT (ver [LICENSE.txt](LICENSE.txt)). Todo el mérito del launcher base es de ese
> proyecto; este repositorio solo lo adapta al Chamosafío.

## Desarrollo

Requisitos: **Node.js 22** (con [nvm-windows](https://github.com/coreybutler/nvm-windows):
`nvm use 22`) y Git.

```powershell
npm install
npm start          # o doble clic en iniciar-desarrollo.bat
```

Compilar el instalador de Windows:

```powershell
npm run dist:win
```

## Cambios respecto de Helios

| Cambio | Archivos |
|---|---|
| Login con el client ID del launcher oficial de Minecraft (flujo de Live, sin app de Azure) | `app/assets/js/officialauth.js`, `ipcconstants.js`, `authmanager.js`, `index.js` |
| Compilación automática desactivada (solo manual, Windows) | `.github/workflows/build.yml` |

La documentación completa del proyecto (decisiones, etapas y guías) está en el repositorio del mod
Chamosafío, carpeta `docs/launcher/`.
