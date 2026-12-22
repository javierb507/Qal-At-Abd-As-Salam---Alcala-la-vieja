#!/usr/bin/env python3
"""
Generador de audios MP3 neuronales en español de España (calidad museo)
para las 6 paradas de la Audioguía Científica de QALAT usando edge-tts.

Voces neuronales:
  - es-ES-AlvaroNeural (Narrador documental)
  - es-ES-ElviraNeural (Guía patrimonial)
"""

import asyncio
from pathlib import Path
import edge_tts

OUT_DIR = Path(__file__).resolve().parents[1] / "frontend" / "public" / "audio"

STOPS = [
    (
        "stop_1_foso",
        "Bienvenido a Qalat Abd al-Salam, la fortaleza andalusí conocida hoy como Alcalá la Vieja. "
        "Nos encontramos ante el collado suroeste, el único flanco accesible de este cerro rodeado de barrancos naturales y el río Henares. "
        "Para aislar la alcazaba, los constructores excavaron un foso seco de unos cinco metros de anchura, "
        "cruzado por un puente desmontable de madera batido directamente desde las torres de la puerta.",
    ),
    (
        "stop_2_puerta",
        "La puerta principal suroeste es el nodo mejor documentado del yacimiento. "
        "Está flanqueada por dos torres asimétricas medidas en codos andalusíes por López Marcos y su equipo: "
        "la Torre cinco al oeste mide diez por doce codos, mientras la Torre seis al este mide ocho por doce. "
        "Su fábrica combina un núcleo de calicanto revestido con grandes sillares de piedra caliza y granito reutilizados de la ciudad romana de Complutum, "
        "enmarcando un pasillo directo con doble arco de herradura.",
    ),
    (
        "stop_3_aljibe",
        "En el corazón de la alcazaba abrimos ahora la sección del gran aljibe subterráneo. "
        "Con una superficie aproximada de treinta metros cuadrados y siete metros de profundidad, "
        "esta obra de ingeniería andalusí recogía el agua de lluvia para garantizar la supervivencia de la guarnición durante un asedio. "
        "Observa su revestimiento hidráulico impermeabilizante y la sólida bóveda de cañón reforzada con tres arcos fajones.",
    ),
    (
        "stop_4_evidencia",
        "Activamos ahora el modo de clasificación de evidencias arqueológicas. "
        "En verde y azul ves los restos medidos y excavados directamente en el terreno, como los silos subterráneos de grano, "
        "el aljibe y las cimentaciones de las murallas. "
        "En naranja y rojo se distinguen claramente las reconstrucciones comparativas y especulativas, "
        "como los cuarteles interiores y los arrabales, para que nunca se confunda una hipótesis con un dato excavado.",
    ),
    (
        "stop_5_albarrana",
        "Avanzamos al año mil cuatrocientos, ya bajo el señorío del Arzobispado de Toledo. "
        "A finales del siglo catorce, el arzobispo Pedro Tenorio impulsó una gran reforma en ladrillo mudéjar. "
        "Frente a ti se alza la emblemática Torre Albarrana de doce metros de altura, el resto mejor conservado hoy en día, "
        "con zócalo macizo de mampostería y cuerpo superior de ladrillo, mientras en el interior del recinto se levanta la iglesia medieval mudéjar.",
    ),
    (
        "stop_6_ciudad",
        "Elevamos la vista sobre todo el valle del Henares. "
        "En el año mil ciento dieciocho, las tropas del arzobispo Bernardo de Sedirac sitiaron la fortaleza apoyándose en el cercano Cerro Malvecino. "
        "Tras la conquista cristiana, la población abandonó progresivamente este cerro y sus arrabales para trasladarse a la orilla opuesta del río, "
        "dando origen al casco histórico actual de Alcalá de Henares en torno a la Catedral Magistral y la Plaza de Cervantes.",
    ),
]

VOICES = {
    "alvaro": "es-ES-AlvaroNeural",
    "elvira": "es-ES-ElviraNeural",
}


async def generate_all():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for key, voice in VOICES.items():
        for slug, text in STOPS:
            out_file = OUT_DIR / f"{slug}_{key}.mp3"
            comm = edge_tts.Communicate(text, voice=voice, rate="-4%")
            await comm.save(str(out_file))
            print(f"Generado: {out_file.name} ({out_file.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    asyncio.run(generate_all())
