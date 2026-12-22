# Metodología Arqueológica y Sistema de Evidencias — QALAT

## 1. Principios de Arqueología Virtual

El proyecto **QALAT** sigue los principios internacionales de transparencia científica en patrimonio digital (Carta de Londres y Principios de Sevilla):

1. **Separación estricta entre dato documentado e hipótesis reconstructiva.**
2. **Etiquetado explícito de geometrías provisionales:** toda planta o MDT esquemático aparece marcado en la base de datos (`is_placeholder_geometry = true`), en la barra superior del visor y en la ficha individual de cada elemento.
3. **No asignación de alturas definitivas sin soporte documental:** cada estructura declara su altura conservada (`preserved_height_m`), su altura reconstruida comparativa (`reconstructed_height_m`) y su rango de incertidumbre (`±height_uncertainty_m`), visualizable en 3D como envolvente transparente.

---

## 2. Escala de Clasificación de Evidencias (E1–E5)

| Nivel | Denominación | Color | ¿Especulativo? | Ejemplos en Alcalá la Vieja |
| :---: | :--- | :---: | :---: | :--- |
| **E1** | Restos existentes medidos | Verde (`#2ecc71`) | No | Torre Albarrana (~12 m), basamentos de Torres 5 y 6, puerta suroeste, aljibe subterráneo. |
| **E2** | Estructuras excavadas y documentadas | Azul (`#3498db`) | No | Lienzos de muralla excavados (>100 m), torres perimetrales, silos, foso, iglesia mudéjar, necrópolis. |
| **E3** | Documentación histórica o iconográfica | Amarillo (`#f1c40f`) | No | Referencias en crónicas árabes y castellanas sobre el asedio de 1118 y las reformas de Pedro Tenorio. |
| **E4** | Reconstrucción arquitectónica comparativa | Naranja (`#e67e22`) | Sí (ocultable) | Alzados completos, almenados califales, volumetría de arrabales y residencia de mando. |
| **E5** | Reconstrucción especulativa | Rojo (`#e74c3c`) | Sí (ocultable) | Cuarteles de guarnición internos y propuestas sin planta completa excavada. |

---

## 3. Rigor Cronológico y Material

- **Fase Califal (c. 980 d. C. · Escenario principal):**
  - Fábricas de doble paramento con **sillería caliza reutilizada de la ciudad romana de *Complutum***, bloques puntuales de granito y núcleo de **calicanto con tablazones de armadura** (López Marcos et al., 2013).
  - Modulación en codos andalusíes documentada en la puerta suroeste: **Torre 5 (10 × 12 codos)**, **Torre 6 (8 × 12 codos)** y lienzos de **4 codos** de espesor.
  - **Exclusión estricta de anacronismos:** no se introducen yeserías nazaríes, arquitectura gótica ni estructuras cristianas bajomedievales (como la torre albarrana de ladrillo) en el escenario de 980 d. C.
- **Hipótesis Emiral (c. 850 d. C.):**
  - Aislada como escenario independiente (`850_hyp`) y etiquetada permanentemente como **Hipótesis no confirmada**, reflejando el debate estratigráfico sobre una posible fundación inicial del siglo IX bajo Muhammad I.
- **Fases Cristianas y Mudéjares (1120–1400 d. C.):**
  - Incorporan fábrica de **ladrillo mudéjar** y mampostería únicamente donde está documentado arqueológicamente (iglesia medieval del siglo XIII–XIV y torre albarrana atribuida al arzobispo Pedro Tenorio a finales del siglo XIV).

---

## 4. Fuentes Primarias Indexadas

1. **Dirección General de Patrimonio Cultural, Comunidad de Madrid** — *Yacimiento arqueológico de Alcalá la Vieja*.
2. **López Marcos, M. Á., Presas Vías, M. M., Serrano Herrero, E., & Torra Pérez, M. (2013)** — *La fortaleza de Qalʿat ʿAbd as-Salam. La recuperación de una dignidad perdida (Alcalá de Henares, Madrid)*. Arqueología de la Arquitectura, 10, e003. DOI: `10.3989/arq.arqt.2013.017` · [Artículo CSIC](https://arqarqt.revistas.csic.es/index.php/arqarqt/article/view/156/168).
3. **Comunidad de Madrid (2021)** — *Alcalá de Henares. Alcalá la Vieja — Dossier de Patrimonio Cultural (PDF)*.
4. **Comunidad de Madrid (2022)** — *Excavación y restauración de dos torres en Alcalá la Vieja*.
5. **Ramírez Galán, M., & Montalvo Laguna, R. (2022)** — *Alcalá la Vieja: reinterpretando el asedio del 1118 desde la arqueología actual*. Editorial Universidad de Alcalá (ISBN `978-84-18979-27-9`).
6. **Torres Balbás, L. (1959)** — *Estudios de arqueología e historia urbana. Complutum, Qal'at 'Abd al-Salam y Alcalá de Henares*. Boletín de la Real Academia de la Historia, 144, 155–188.
7. **Instituto Geográfico Nacional (IGN / CNIG)** — *MDT02 / PNOA-LiDAR, Hoja MTN50 0560 (Alcalá de Henares)*, `EPSG:25830`.
