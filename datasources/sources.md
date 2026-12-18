# Fonts i model de dades dels jocs de miniatures

Document consolidat per a la base de dades de miniatures.

## Infinity

Font principal: [Infinity Army oficial](https://infinityuniverse.com/army/infinity), amb API pública de Corvus Belli.

Endpoints utilitzats com a referència:

```text
GET https://api.corvusbelli.com/army/infinity/en/metadata
GET https://api.corvusbelli.com/army/units/en/{FACTION_ID}
GET https://api.corvusbelli.com/army/units/en/{FACTION_ID}/miniatures
```

Dades principals: faccions, sectorials, unitats, perfils, loadouts, punts, SWC, AVA, armes, equipament, skills, miniatures i productes. Cal conservar també el JSON original, la versió de la font i la data d’importació.

## Warhammer 40,000

Font de dades: [Wahapedia Data Export 11th edition](https://wahapedia.ru/wh40k11ed/the-rules/data-export/). Aquesta pàgina enllaça els CSV actualitzats i l’[especificació XLSX](https://wahapedia.ru/wh40k11ed/Export%20Data%20Specs.xlsx?v=20260817b). L’XLSX disponible localment és només una còpia de l’especificació i no conté encara les dades reals.

Taules disponibles a l’especificació:

```text
Factions.csv
Source.csv
Datasheets.csv
Datasheets_abilities.csv
Datasheets_keywords.csv
Datasheets_models.csv
Datasheets_options.csv
Datasheets_wargear.csv
Datasheets_unit_composition.csv
Datasheets_models_cost.csv
Datasheets_stratagems.csv
Datasheets_enhancements.csv
Datasheets_detachment_abilities.csv
Datasheets_leader.csv
Abilities.csv
Enhancements.csv
Detachments.csv
```

Per a l’aplicació, les dades essencials són `faction`, `unit`, `role`, `source`, `composition`, `loadout`, `models`, `weapons`, `keywords`, `transport` i `costs`. Els CSV s’han d’importar com a UTF-8 amb `|` com a separador i conservar els identificadors com a text.

La descàrrega s’ha de fer des de la pàgina d’exportació, perquè els fitxers s’actualitzen quan canvien les dades. No hi ha una API JSON oficial; l’exportació és un conjunt de CSV relacionats.

## Middle-earth Strategy Battle Game (MESBG)

Fonts de dades:

- [MESBG List Builder — Profile Database](https://v2024.mesbg-list-builder.com/database), per consultar els perfils i les targetes.
- [JSON de perfils](https://raw.githubusercontent.com/mhollink/mesbg-list-builder-v2024/main/src/assets/data/profile_data.json), amb estadístiques, regles, heroic actions i wargear.
- [JSON de llistes d’exèrcit](https://raw.githubusercontent.com/mhollink/mesbg-list-builder-v2024/main/src/assets/data/army_list_data.json), amb les llistes i les seves regles.
- [Repositori font](https://github.com/mhollink/mesbg-list-builder-v2024), per descarregar o versionar els fitxers.

La base de dades mostra perfils, `Origin`, `Available Army Lists`, estadístiques, wargear, regles especials i accions heroiques. Un perfil pot aparèixer en diverses llistes, per tant la relació perfil–llista és molts-a-molts.

La targeta `Card` conté també els punts. Per exemple, `Abrakhan Merchant Guard` hi apareix amb `9 pts`. La targeta és una imatge, de manera que cal conservar l’URL i extreure els camps des de la font estructurada o amb OCR validat.

Model recomanat:

```text
army_lists
profiles
profile_army_lists
profile_stats
profile_wargear
special_rules
profile_special_rules
heroic_actions
profile_heroic_actions
profile_costs
```

## Star Wars: Shatterpoint

Font de consulta: [ShatterpointDB — Characters](https://shatterpointdb.com/characters/).

No he localitzat cap exportació JSON/CSV ni endpoint públic de descàrrega massiva. L’accés disponible és la llista de personatges i les pàgines individuals, per exemple [General Anakin Skywalker](https://shatterpointdb.com/characters/general-anakin-skywalker). Per importar-los caldria consultar aquestes pàgines o trobar una API interna no documentada, respectant les condicions del lloc.

Cada entrada és un perfil únic de personatge o unitat. No hi ha una taula de faccions ni loadouts. El perfil conté tags inicials, era final, punts d’esquadra, Force, Unit Type, Stamina, Durability, abilities, stances i imatges.

Els tags es guarden només com a labels, sense els enllaços. Exemple de General Anakin Skywalker:

```text
501st
Force User
Galactic Republic
Jedi
```

I l’era es desa separadament:

```text
Clone Wars
```

Model recomanat:

```text
characters
tags
character_tags
abilities
character_abilities
stances
related_sets
character_sets
```

## Warhammer: The Old World

Fonts de dades:

- [Old World Builder](https://old-world-builder.com/new), per crear llistes.
- [Custom datasets](https://old-world-builder.com/custom-datasets), per descarregar datasets.
- [Datasets Editor](https://old-world-builder.com/datasets), per carregar un dataset existent i copiar el JSON.
- [Documentació del format JSON](https://github.com/nthiebes/old-world-builder/blob/main/docs/datasets.md).
- [Repositori font](https://github.com/nthiebes/old-world-builder), amb el codi i la documentació dels datasets.

Les unitats es poden obtenir de forma estructurada des de [Datasets Editor](https://old-world-builder.com/datasets): seleccionar l’exèrcit, prémer `Load existing dataset` i copiar el `JSON output` amb `Copy JSON`.

El dataset observat d’`Imperio del Hombre` contenia 61 entrades:

```text
characters: 15
core: 21
special: 19
rare: 5
mercenaries: 1
allies: 0
```

Cada unitat pot incloure:

```text
name_en / name_es / altres traduccions
id
points
armyComposition
minimum / maximum
command
equipment
armor
options
mounts
items
lores
specialRules
notes
```

Els costos poden aparèixer a `points`, `command[].points`, `equipment[].points`, `armor[].points`, `options[].points` i `mounts[].points`. Cal conservar també `perModel`, `exclusive`, `stackable`, `active`, `equippedDefault`, `alwaysActive` i `armyComposition`, perquè defineixen les restriccions de construcció de llista.

## Notes de procedència

- Guardar sempre la font, URL, versió o data d’importació.
- Conservar el raw original abans de normalitzar-lo.
- No inventar punts ni opcions quan la font no els exposi.
- Revisar les condicions d’ús i drets de les dades, imatges, logos i regles abans de redistribuir-les.
