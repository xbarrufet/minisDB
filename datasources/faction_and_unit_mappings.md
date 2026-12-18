La regla general seria:

- `faction_nodes`: estructura de pertinença i disponibilitat.
- `unit_labels`: etiquetes de cerca o classificació.
- `unit_faction_nodes`: relació que diu on es pot utilitzar una unitat.

## Mapeig per joc

| Joc | `faction_nodes` | `unit_labels` |
|---|---|---|
| Infinity | Faction → Sectorial | Tipus de tropa, classificació, skills, keywords |
| Warhammer 40K | Faction → Subfaction; opcionalment Detachment | Battlefield role, keywords i faction keywords |
| MESBG | Origin/Army List | Role, keywords, origen i altres classificacions |
| Shatterpoint | Cap node de facció | Tags, afiliació, era, tipus d’unitat |
| Old World | Army → Army Composition/Journal | Mercenary, named, role, war machine, wizard, etc. |

### Infinity

```text
faction_nodes
├─ PanOceania              faction
│  └─ Military Orders      subfaction
└─ Yu Jing                 faction
```

Una unitat es relaciona amb el sectorial mitjançant `unit_faction_nodes`.

`unit_labels`:

```text
unit_id | label              | label_type
--------|--------------------|------------
unit-1  | LI                 | troop_type
unit-1  | Mechanized          | classification
unit-1  | Doctor             | skill
```

No guardaria `PanOceania` com a label si ja és una relació de facció.

### Warhammer 40K

```text
faction_nodes
├─ Space Marines          faction
│  └─ Blood Angels        subfaction
└─ Adepta Sororitas      faction
```

Si la font no permet saber clarament quin és el pare, s’importen com a nodes independents i no s’inventa la jerarquia.

`unit_labels`:

```text
unit_id | label              | label_type
--------|--------------------|------------
unit-1  | Character           | battlefield_role
unit-1  | Infantry            | keyword
unit-1  | Imperium            | faction_keyword
unit-1  | Psyker              | keyword
```

Els `Detachments` els tractaria com a `node_type = detachment` només si cal controlar-ne la disponibilitat. No són necessàriament una subfacció.

### MESBG

MESBG no té una jerarquia de facció tan estricta. Utilitzaria les llistes d’exèrcit com a nodes:

```text
faction_nodes
├─ Army of Minas Tirith       army_list
├─ Rohan                      army_list
└─ Mordor                     army_list
```

Si la font dona un `Origin`, es pot guardar com a label:

```text
unit_id | label              | label_type
--------|--------------------|------------
unit-1  | Gondor             | origin
unit-1  | Hero               | role
unit-1  | Warrior            | role
```

La disponibilitat de la unitat dins d’una llista va a `unit_faction_nodes`, no a `unit_labels`.

### Shatterpoint

No crearia cap `faction_node`.

```text
faction_nodes
-- cap registre necessari
```

Els tags del perfil van a `unit_labels`:

```text
unit_id | label              | label_type
--------|--------------------|------------
anakin  | 501st              | affiliation
anakin  | Force User         | keyword
anakin  | Galactic Republic  | affiliation
anakin  | Jedi               | keyword
anakin  | Clone Wars         | era
```

L’ordre original es conserva amb `position`.

`Unit Type` —Primary, Secondary, Supporting— pot ser una columna pròpia de `units` i, opcionalment, també un label de tipus `role`.

### Warhammer: The Old World

Els exèrcits i composicions són nodes:

```text
faction_nodes
├─ Empire of Man             faction
│  ├─ City-State of Nuln     composition
│  └─ Knights Panther        composition
└─ Orcs & Goblins            faction
```

La categoria `characters`, `core`, `special`, `rare` no és una facció: va a `unit_faction_nodes.category`.

`unit_labels` només per classificacions útils:

```text
unit_id | label              | label_type
--------|--------------------|------------
unit-1  | Mercenary          | availability
unit-1  | Named              | profile_type
unit-1  | Wizard             | role
unit-1  | War Machine        | role
```

Les regles de `armyComposition` i les restriccions de composició han d’anar a `unit_faction_nodes`, perquè poden variar segons l’exèrcit.

## Resum important

```text
faction_nodes
    = on existeix o es pot utilitzar la unitat

unit_faction_nodes
    = amb quina categoria i restriccions es pot utilitzar

unit_labels
    = com podem classificar o cercar la unitat
```

Aquesta separació evita convertir tags, keywords o rols en falses faccions.