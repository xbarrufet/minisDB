# minisDB

Aplicació web per mantenir i consultar una base de dades de miniatures i perfils de jocs de miniatures per a wargames.

L’objectiu del projecte és centralitzar dades de diferents jocs, conservar-ne la procedència i facilitar-ne la importació, revisió i manteniment.

## Tecnologia recomanada

Per a aquesta aplicació es recomana una arquitectura web de tipus SPA:

- **Frontend:** React amb TypeScript.
- **Build i desenvolupament:** Vite.
- **Base de dades i backend:** Supabase amb PostgreSQL.
- **Accés a les dades:** `@supabase/supabase-js`.
- **Autenticació i permisos:** Supabase Auth i Row Level Security (RLS).
- **Rutes:** React Router.
- **Estat i cache de dades:** TanStack Query, si el nombre de pantalles i consultes ho fa necessari.
- **Estils:** Tailwind CSS o una llibreria de components compatible amb React.

Vite és una bona opció perquè l’aplicació serà principalment un panell de manteniment autenticat, sense necessitat inicial de renderitzat al servidor ni d’optimització SEO. React recomana evitar Create React App, que ja està deprecada. Supabase ofereix una guia específica per integrar React amb Vite i `supabase-js`.

### Variables d’entorn

La connexió del frontend s’ha de configurar amb variables públiques del projecte, mai amb la clau secreta:

```env
VITE_SUPABASE_URL=https://el-projecte.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=la-clau-publishable
```

Les polítiques RLS han de protegir les taules de Supabase. La clau secreta només s’ha d’utilitzar en un entorn de servidor segur, mai en el navegador.

## Posada en marxa

Requisits: Node.js 20.19 o superior.

```bash
npm install
npm run dev
```

Per comprovar els tipus i generar la build de producció:

```bash
npm run typecheck
npm run build
```

El scaffold inicial funciona amb dades locals de demostració. La connexió amb Supabase ja està preparada a `src/lib/supabase.ts` i s’activarà quan existeixin les variables d’entorn corresponents.

## Jocs previstos

La base de dades està pensada per treballar amb:

- Infinity
- Warhammer 40,000
- Middle-earth Strategy Battle Game (MESBG)
- Star Wars: Shatterpoint
- Warhammer: The Old World

Les fonts i les notes del model de dades es troben a [`datasources/sources.md`](./datasources/sources.md).

## Funcionalitats previstes

- Importar dades de jocs, faccions, exèrcits, unitats i perfils.
- CRUD de miniatures amb el seu estat SPRUE, PRIMED, BASE COAT, PAINTED, COMPLETED

## Estructura actual

```text
.
├── src/
│   ├── lib/supabase.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── datasources/
│   ├── Export Data Specs.xlsx
│   └── sources.md
├── package.json
├── vite.config.ts
├── .gitignore
└── README.md
```

## Configuració local

La configuració local de Supabase es desa a `supabase.cfg`, però aquest fitxer està exclòs de Git perquè pot contenir claus i credencials sensibles.

No s’han de publicar mai les claus secretes ni les cadenes de connexió. Per compartir la configuració, utilitzeu variables d’entorn o un fitxer d’exemple sense secrets.

## Fonts de dades

Cada font s’ha de tractar segons el seu format i les seves condicions d’ús. Abans d’importar o redistribuir dades, cal:

1. Conservar el fitxer o resposta original.
2. Registrar l’URL, la versió o la data de consulta.
3. Validar els identificadors, els punts i les relacions.
4. Revisar els drets d’ús de dades, imatges, logos i regles.

## Estat del projecte

El projecte disposa d’un scaffold funcional amb React, TypeScript i Vite, una vista inicial d’inventari i una primera estructura preparada per connectar-la amb Supabase. La persistència, l’autenticació i els processos d’importació s’aniran afegint progressivament.

## Llicència

Encara no s’ha definit la llicència del projecte.
