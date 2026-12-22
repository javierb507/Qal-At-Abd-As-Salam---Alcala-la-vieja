# QALAT — Arqueología Virtual 3D de Alcalá la Vieja (*Qal'at 'Abd al-Salam*)

[![Visor 3D en Directo](https://img.shields.io/badge/🚀_Visor_3D_en_Directo-GitHub_Pages-d97706?style=for-the-badge)](https://javierb507.github.io/Qal-At-Abd-As-Salam---Alcala-la-vieja/)

> **🌐 Probar el Visor 3D interactivo en directo (GitHub Pages):**  
> 👉 **https://javierb507.github.io/Qal-At-Abd-As-Salam---Alcala-la-vieja/**  
> *(Funciona directamente en navegador de escritorio y móvil, con geolocalización GPS sobre HTTPS)*

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R3F%20%2B%20Drei-000000?logo=threedotjs)
![CRS](https://img.shields.io/badge/SRC-EPSG%3A25830%20(ETRS89%20UTM%2030N)-2ecc71)
![Evidencia](https://img.shields.io/badge/Transparencia%20Cient%C3%ADfica-Escala%20E1--E5-f59e0b)
![Fases](https://img.shields.io/badge/Fases%20Hist%C3%B3ricas-850--Actualidad-8b5cf6)

Reconstrucción 3D interactiva, georreferenciada y científicamente informada del yacimiento arqueológico de **Alcalá la Vieja** (*Qal'at 'Abd al-Salam*), fortaleza andalusí de la Marca Media situada en el Parque Natural de Los Cerros de **Alcalá de Henares (Madrid, España)**.

El proyecto integra evidencia arqueológica documentada, investigación histórica, datos geoespaciales reales (`ETRS89 / UTM Huso 30N · EPSG:25830`), cartografía satelital interactiva tipo **Google Maps 3D**, geolocalización GPS y modelado arquitectónico paramétrico con trazabilidad epistémica completa (**E1–E5**).

---

## Galería del Visor Interactivo 3D

### 1. Escenario Principal: Fortaleza Califal (c. 980 d. C.) y Ficha de Evidencia
Reconstrucción del recinto fortificado (~2 ha) en sillería caliza reutilizada de *Complutum*, modulación en codos andalusíes (Torre 5: `10×12 codos`, Torre 6: `8×12 codos`, murallas: `4 codos`), puerta suroeste con arcos de herradura, foso con puente desmontable e inspector de 10 campos de evidencia.

![Fase Califal 980 d. C. y Ficha de Evidencia](docs/screenshots/01_califal_980.png)

### 2. Emplazamiento Real y Ciudad Actual de Alcalá de Henares (Entorno 6,8 km × 6,8 km)
Vista panorámica tipo Google Earth mostrando la relación topográfica entre el cerro fortificado de **Alcalá la Vieja (644 m)**, el valle del **río Henares (584 m)** y la ciudad actual de **Alcalá de Henares** (*Plaza de Cervantes*, *Catedral Magistral*, *Palacio Arzobispal*, *Barrio del Val*, *Puente del Zulema* y *Complutum Romana*).

![Emplazamiento de Alcalá la Vieja frente a la ciudad actual de Alcalá de Henares](docs/screenshots/02_emplazamiento_alcala.png)

### 3. Modo de Evidencias (E1–E5), Controles Arqueológicos y Sección del Aljibe
Visualización por código de colores de certeza arqueológica (`E1` restos medidos → `E5` reconstrucción especulativa), panel de 15 herramientas interactivas y corte transversal del aljibe subterráneo abovedado (~30 m², 7 m de profundidad).

![Modo de Evidencias E1-E5 y Sección del Aljibe](docs/screenshots/03_evidencia_aljibe.png)

### 4. Fase Bajomedieval (c. 1400 d. C.) — Reformas del Arzobispo Pedro Tenorio
Incorporación de fábricas de **ladrillo mudéjar** donde están documentadas arqueológicamente: la emblemática **Torre Albarrana** (~12 m de altura conservada, `E1`) y la iglesia medieval mudéjar.

![Fase 1400 d. C. y Torre Albarrana](docs/screenshots/04_fase_1400_albarrana.png)

---

## Ficha Geoespacial y Arqueológica del Yacimiento

| Parámetro | Valor Documentado |
| :--- | :--- |
| **Nombre histórico** | *Qal'at 'Abd al-Salam* (Alcalá la Vieja) |
| **Ubicación** | Parque Natural de Los Cerros, Alcalá de Henares (Madrid, España) |
| **Coordenadas WGS84** | `40.4825° N, 3.3372° O` |
| **Coordenadas ETRS89 / UTM 30N (`EPSG:25830`)** | `X = 471.419 m`, `Y = 4.481.435 m`, `Z = 644 m s.n.m.` |
| **Superficie del recinto fortificado** | ~2 hectáreas (perímetro irregular con 9 torres documentadas) |
| **Modulación constructiva (López Marcos et al., 2013)** | Torre 5: `10 × 12 codos` · Torre 6: `8 × 12 codos` · Muralla: `4 codos` |
| **Hitos topográficos integrados** | Valle del Henares (`584 m`), Cerro Malvecino (`695 m`, asedio 1118), Cerro Ecce Homo (`835 m`) |

---

## Principio de Transparencia Científica

> **La transparencia científica prevalece sobre el fotorrealismo.**  
> En esta versión MVP, el relieve 3D se interpola a partir de puntos de control altimétricos documentados del IGN (`MDT esquemático` pendiente de ingesta del GeoTIFF oficial `MDT02 / PNOA-LiDAR`) y las plantas horizontales se etiquetan explícitamente como `DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL` ancladas a métricas publicadas. Ninguna geometría provisional se presenta como levantamiento arqueológico definitivo.

---

## Escenarios Históricos Independientes

| Fase | Periodo | Estatus |
| :--- | :--- | :--- |
| **c. 980 d. C. (Principal)** | Califato de Córdoba (*al-Hakam II / Hisham II*) | **Escenario principal reconstruido** |
| **c. 850 d. C.** | Emirato de Córdoba (*Muhammad I*) | **Hipótesis alternativa no confirmada** |
| **c. 1100 d. C.** | Taifa de Toledo / Frontera Almorávide | Escenario histórico independiente |
| **c. 1120 d. C.** | Posconquista castellana (tras el asedio de 1118) | Escenario histórico independiente |
| **c. 1300 d. C.** | Plena Edad Media cristiana / Iglesia mudéjar | Escenario histórico independiente |
| **c. 1400 d. C.** | Reformas del arzobispo Pedro Tenorio (*Torre Albarrana*) | Escenario histórico independiente |
| **Actualidad** | Restos arqueológicos consolidados (BIC) | Estado actual del yacimiento |

---

## Características Principales (15 Herramientas + Google Maps 3D)

- **Navegación estilo Google Maps / Google Earth 3D:** capas **Satélite**, **Híbrido**, **Mapa** y **Relieve**, buscador flotante *fly-to* (torres + hitos de la Alcalá actual), brújula interactiva, alternador **2D / 3D**, zoom `+`/`−`, escala métrica dinámica y **geolocalización GPS real («Mi ubicación»)**.
- **Las 15 herramientas arqueológicas interactivas:**
  1. Cámara orbital · 2. Primera persona (`WASD`, 1,65 m) · 3. Dron aéreo (`WASD + Q/E`) · 4. Línea temporal de 7 fases · 5. Modo Materiales vs. Evidencias (`E1–E5`) + filtro independiente para ocultar especulativos (`E4–E5`) · 6. Superposición de restos arqueológicos · 7. Selección individual de las 9 torres (`T1`–`T9`) y todas las estructuras · 8. Inspector de 10 campos y fuentes primarias · 9. Regla 3D punto a punto · 10. Parámetros ajustables y envolvente de incertidumbre (`±m`) · 11. Comparador de hipótesis alternativas · 12. Sección transversal del aljibe subterráneo · 13. Terreno actual vs. medieval hipotético · 14. Simulación solar a `40,48° N` · 15. Exportación directa a `.GLB`, `.GeoJSON` y `.JSON`.

---

## Puesta en Marcha

### 1. Arrancar el Visor 3D Interactivo
```bash
cd qalat/frontend
npm install
npm run dev
```
Abrir en el navegador: `http://127.0.0.1:5173/`

### 2. Reconstruir la Base de Datos SQLite de Evidencias y GeoJSON
```bash
python3 qalat/data/evidence/build_db.py
```

### 3. Ingesta de Datos Reales IGN MDT02 / PNOA-LiDAR y Publicaciones
```bash
pip install -r qalat/scripts/requirements.txt
python3 qalat/scripts/terrain_processing/fetch_ign_mdt.py
python3 qalat/scripts/plan_digitization/fetch_and_validate.py
```

### 4. Generación Paramétrica en Blender (`bpy`)
```bash
blender --background --python qalat/scripts/model_generation/generate_qalat_blender.py
```

---

## Hoja de Ruta (Roadmap · Issues Abiertas)

Las próximas mejoras científicas y técnicas están organizadas en el [tablón de Issues](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues):

- [#1](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/1) Ingesta real del MDT02 y nube de puntos PNOA-LiDAR (IGN Hoja 0560)
- [#2](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/2) Digitalización CAD georreferenciada de planimetrías publicadas (CSIC 2013 y Comunidad de Madrid)
- [#3](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/3) Integración de fotogrametría real / escaneo LiDAR (glTF) de los restos conservados (`E1`)
- [#4](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/4) Simulación arqueológica del asedio de 1118 (cuencas visuales desde Cerro Malvecino)
- [#5](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/5) Comparador visual *Split-Screen* (cortinilla antes/después) entre fases e hipótesis
- [#6](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/6) Rutas guiadas inmersivas, audioguía científica y activación por proximidad GPS in situ
- [#7](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/7) Visor estratigráfico de paramentos y Matriz de Harris interactiva
- [#8](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/8) Pipeline automatizado Blender (`.glb`) y exportación de fichas PDF / BibTeX
- [#9](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/9) Simulación hidrológica del Aljibe subterráneo y autonomía ante asedios
- [#10](https://github.com/javierb507/Qal-At-Abd-As-Salam---Alcala-la-vieja/issues/10) PWA offline y Realidad Aumentada (WebXR) para visitas sobre el terreno

---

## Documentación y Referencias

- [PROMPT_ORIGINAL.md](./PROMPT_ORIGINAL.md) — Prompt fundacional íntegro e historial de iteraciones.
- [qalat/docs/METODOLOGIA_ARQUEOLOGICA.md](./qalat/docs/METODOLOGIA_ARQUEOLOGICA.md) — Escala `E1–E5`, rigor material y bibliografía primaria (López Marcos et al., CSIC 2013; Ramírez Galán & Montalvo Laguna, 2022; Torres Balbás, 1959; Comunidad de Madrid).
- [qalat/docs/ARQUITECTURA_TECNICA.md](./qalat/docs/ARQUITECTURA_TECNICA.md) — Arquitectura frontend 3D, motor satélite, texturas PBR y pipelines SIG/Blender.
- [qalat/docs/GUIA_DE_USO.md](./qalat/docs/GUIA_DE_USO.md) — Manual de uso del visor interactivo y la geolocalización GPS.
