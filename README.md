# Sector Neón — Top-Down Shooter

Shooter arcade top-down en JavaScript puro y Canvas 2D, sin dependencias ni paso de compilación. Corre directamente en el navegador.

**Jugar online:** https://omegamcmaster.github.io/Game-tiritos/

## Contenido

- Oleadas infinitas de enemigos con 8 tipos (grunts, rápidos, bandidos, tanques, wraiths, thugs, segadores y ninjas).
- Cada enemigo tiene habilidades propias: orbes, cuchillos, shurikens, bombas de plasma y ondas de choque.
- Jefes que, al caer, despiertan un **Big Monster**; al vencerlo se abre el portón al siguiente escenario.
- 4 escenarios (`lot`, `park`, `factory`, `crypt`) y 6 armas comprables en tienda.
- 3 poderes recargables al derribar enemigos: Meteorito, Escudo y Turbo.
- Granadas lanzables (máximo 3); los enemigos pueden soltarlas al morir.
- Música y efectos generados en tiempo real con Web Audio.
- Diálogos con retratos para jefes y Big Monsters.

## Controles

| Acción | Control |
| --- | --- |
| Moverte | `WASD` o flechas |
| Apuntar y disparar | Ratón + clic izquierdo |
| Esquivar | `Shift` o `Espacio` |
| Lanzar granada | `C` o clic derecho |
| Meteorito / Escudo / Turbo | `Q` / `F` / `G` |
| Cambiar de arma | `1`–`6` |
| Tienda | `E`, `Tab` o `B` |
| Hablar con personajes | `T` |
| Pausa | `P` o `Esc` |
| Iniciar / avanzar / reintentar | `Enter` o clic |

## Ejecutar en local

Abre `index.html` directamente o sirve la carpeta con un servidor estático:

```powershell
python -m http.server 8000
```

Luego entra a `http://localhost:8000/`.

## Estructura

- `index.html` — página y canvas.
- `style.css` — estilos básicos.
- `game.js` — lógica completa del juego, audio y render.
- `animations.js` — definiciones de animaciones FX.
- `Imagenes/` — sprites, escenarios, retratos y animaciones.

## Publicación

El juego se publica automáticamente con **GitHub Pages** desde la rama `main` (raíz del repositorio).
