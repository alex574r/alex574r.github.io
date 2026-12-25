# Portafolio

Sitio personal hecho con Vue y Vite, publicado en GitHub Pages.

- `frontend/` — el sitio.
- `content/content.json` — todo lo que se puede editar: textos, imágenes, enlaces, orden y qué se muestra.

El contenido se edita desde un panel que vive en un repositorio privado aparte. En la computadora va dentro de
esta carpeta, como `backend/`, y aquí se ignora. El sitio no depende de él para mostrarse.

## Probar en tu computadora

```powershell
npm --prefix frontend install
```

```powershell
npm --prefix frontend run dev
```

Se abre en http://localhost:5173.

## Publicar

**Antes de la primera vez:** en GitHub, *Settings → Pages → Source*, elige **GitHub Actions**. Si se queda en
"Deploy from a branch", la página deja de verse.

Después, cada cambio en `frontend/` o `content/` que llegue a `main` se publica solo. Se sigue en la pestaña
*Actions*, en "Publicar sitio".

## Cosas que conviene saber

- Publicar desde el panel crea un commit en `main`: antes de trabajar en tu computadora, haz `git pull`.
- Ocultar algo no lo hace privado: este repositorio es público.

## Créditos

- Vidrio líquido: fórmula de [Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass) (Apache-2.0).
- Monitor retro: modelo y texturas de [henryjeff/portfolio-website](https://github.com/henryjeff/portfolio-website) (MIT),
  ver `frontend/public/monitor/LICENSE.txt`.

## Pruebas

```powershell
npm --prefix frontend test
```
