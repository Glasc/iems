# Colección de IEMs

Sitio estático de una página: cada IEM de la colección aparece con su curva de respuesta en frecuencia medida contra un target (Harman IE 2019 por defecto), una descripción de su sonido derivada de la medición y una lámina abstracta generada con esa misma curva.

- `index.html`, `styles.css`, `app.js` — el sitio (sin build, sin dependencias).
- `data/curves.json` — curvas normalizadas a 1 kHz, suavizadas a 1/12 de octava (200 puntos, 20 Hz–20 kHz).
- `data/collection.json` — fichas, textos, colores y procedencia de cada medición.
- `scripts/fetch-data.mjs` — reconstruye `data/curves.json` desde Squiglink, AutoEQ (oratory1990) y Rtings.
- `scripts/_fonts.mjs` — descarga las fuentes (Cormorant Garamond y Karla, OFL) desde Google Fonts.

## Datos

Las mediciones son públicas:

- In-ear (8): bases de Squiglink (Super Review, Jaytiss, A Tech Reviews, Fahryst, DHRME), clon de IEC 711.
- FiiO FT1: oratory1990 (GRAS 45BC-10) vía AutoEq, contra Harman OE 2018.
- Sennheiser HD 4.40 BT: Rtings (HMS II.3), contra el target Harman OE de la misma medición.

Normalización: 1 kHz = 0 dB para la curva y el target. Suavizado: 1/12 de octava. Desvío medio: RMS entre 100 Hz y 10 kHz.

## Desarrollo

```bash
node scripts/fetch-data.mjs   # opcional: regenera las curvas
npx serve .                   # o cualquier servidor estático
```

## Despliegue

`Dockerfile` sirve el sitio con nginx en el puerto 80. En Dokploy: app de tipo git apuntando a este repositorio, build type `dockerfile`, dominio `iems.cesarfunes.com` con Let's Encrypt.

## Créditos

Mediciones: sus autores (ver cada ficha). Targets: Harman IE 2019 y Harman OE 2018. Fuentes: Cormorant Garamond y Karla (SIL Open Font License).
