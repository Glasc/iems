# Colección de IEMs

Sitio estático de una página: un banco de pruebas para diez IEM y auriculares. Un índice con las diez piezas y una gráfica viva; al abrir una ficha, la curva de respuesta medida contra Harman, el desvío por bandas y una descripción de cómo suena.

## Qué hay

- **Portada**: las diez curvas superpuestas, cada una en su color, como huella de la colección.
- **Atlas**: las diez piezas en una lista comparativa (sparkline + RMS) y una gráfica grande que sigue la pieza activa.
- **Ficha**: gráfica interactiva, vista **Curva / Desvío**, selector de target (Harman IE 2019 / Super 22 en in-ear), comparador A/B por chips y lectura de Hz/dB con el cursor.
- **Protocolo**: normalización, suavizado, referencias y desvío, con un ejemplo real.
- **Tema**: Flexoki light/dark, por defecto el del sistema; el toggle recuerda la elección.

Sin build, sin dependencias, sin analítica.

## Archivos

- `index.html`, `styles.css`, `app.js` — el sitio.
- `data/curves.json` — curvas normalizadas a 1 kHz, suavizadas a 1/12 de octava (200 puntos, 20 Hz–20 kHz) y targets.
- `data/collection.json` — fichas, textos, acentos y procedencia de cada medición.
- `scripts/fetch-data.mjs` — reconstruye `data/curves.json` desde AudioAmigo, Squiglink, AutoEQ (oratory1990) y Rtings.
- `scripts/_fonts.mjs` — descarga las fuentes variables (Archivo y Spline Sans Mono, OFL) desde Google Fonts.

## Datos

Las mediciones son públicas:

- In-ear (8): seis de [AudioAmigo](https://audioamigo.squig.link/) en un clon de IEC 60318-4 — Performer 5+2 (Performer 7), Doscinco, T10, Cadenza II, Wan'er S.G 2 Amethyst Dragon y Space Travel. Nora (A Tech Reviews) y Gale (Jaytiss) siguen en un clon de IEC 711.
- FiiO FT1: oratory1990 (GRAS 45BC-10) vía AutoEq, contra Harman OE 2018.
- Sennheiser HD 4.40 BT: Rtings (HMS II.3), contra el target Harman OE de la misma medición.

AudioAmigo es la fuente principal del catálogo in-ear; las dos piezas que no están en su base conservan su medición original, con el rig anotado en cada ficha.

Normalización: 1 kHz = 0 dB para la curva y el target. Suavizado: 1/12 de octava. Desvío medio: RMS entre 100 Hz y 10 kHz.

## Desarrollo

```bash
node scripts/fetch-data.mjs   # opcional: regenera las curvas
npx serve .                   # o cualquier servidor estático
```

## Despliegue

`Dockerfile` sirve el sitio con nginx en el puerto 80. En Dokploy: app de tipo git apuntando a este repositorio, build type `dockerfile`, dominio `iems.cesarfunes.com` con Let's Encrypt.

## Créditos

Mediciones: sus autores (ver cada ficha). Targets: Harman IE 2019 y Harman OE 2018. Paleta: [Flexoki](https://stephango.com/flexoki). Fuentes: Archivo y Spline Sans Mono (SIL Open Font License).
