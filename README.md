# TenisTrack

TenisTrack es un marcador y ranking de tenis para un grupo cerrado de
amigos. Cada partido confirmado recalcula el ELO al instante, guarda el
historial cara a cara entre jugadores y va destapando rachas, remontadas
y sorpresas a base de insignias automáticas.

## Características

- 🔐 Login con GitHub o Google (Firebase Auth)
- 🎟️ Grupo cerrado por invitación: un admin invita por nombre de
  usuario y esa persona lo reclama al registrarse
- 🎾 Registro de partidos por sets, con confirmación de ambos jugadores
  antes de contar para el ranking
- 📈 Ranking ELO (K=32) recalculado en cada partido confirmado, general
  y por temporada
- 🔥 Heatmap de actividad estilo GitHub con los partidos jugados
- ⚔️ Página de cara a cara (H2H) por rival, con historial y
  probabilidad de victoria antes de jugar
- 📅 Calendario de retos: proponer, aceptar o rechazar partido con
  fecha y hora
- 🏅 Insignias automáticas (rachas de victorias, remontadas, giant
  killer) y racha actual en el perfil
- 🏆 Temporadas trimestrales con snapshot de campeón al cerrar cada una
- 📊 Gráfico de evolución del ELO por jugador
- 🌶️ Modo picante: comentario automático generado a partir de cómo fue
  el partido
- 🙋 Perfil editable: nombre, nombre de usuario, avatar (predefinido o
  foto propia redimensionada en el navegador)
- 📱 PWA instalable, con modo claro/oscuro y diseño responsive con
  parallax en scroll

## Stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS v4 ·
Firebase (Auth + Firestore + Admin SDK) · GSAP + ScrollTrigger

## Empezar

Requisitos: Node.js 20+, un proyecto de [Firebase](https://console.firebase.google.com)
con Authentication (proveedores GitHub y Google) y Firestore activados.

```bash
npm install
cp .env.example .env.local   # rellena las variables (ver comentarios en el archivo)
npm run dev
```

Publica `firestore.rules` desde la consola de Firebase (o con la CLI)
antes de usar la app: sin ellas, el registro de partidos y el sistema
de invitaciones no tendrán permisos para escribir.

Abre [http://localhost:3000](http://localhost:3000), entra con GitHub o
Google y, si eres el primer usuario, invítate a ti mismo a
`allowlist/{tu-usuario}` desde la consola de Firestore para poder
completar el registro.

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx                # Landing + login
│   ├── dashboard/               # Ranking, récord y actividad del grupo
│   ├── matches/new/             # Registrar partido
│   ├── matches/[id]/            # Confirmar / disputar partido
│   ├── players/[id]/            # Ficha de jugador
│   ├── h2h/[opponentId]/        # Cara a cara entre dos jugadores
│   ├── challenges/              # Calendario de retos
│   ├── seasons/                 # Temporadas e histórico
│   ├── profile/                 # Mi perfil (nombre, usuario, avatar)
│   ├── admin/                   # Invitar jugadores
│   └── api/
│       ├── allowlist/           # Invitar por nombre de usuario (Admin SDK)
│       ├── matches/confirm/     # Confirma partido + recalcula ELO
│       ├── matches/dispute/     # Marca un partido como disputado
│       └── seasons/close/       # Cierra temporada y guarda el campeón
├── components/                  # UI: ranking, heatmap, gráfico ELO, formularios...
├── hooks/                       # Suscripciones a Firestore (jugadores, partidos, retos, temporadas)
└── lib/
    ├── elo.ts          # Cálculo de ELO
    ├── badges.ts        # Reglas de insignias
    ├── picante.ts        # Generador de comentarios
    ├── season.ts          # Lógica de temporadas
    ├── auth-context.tsx    # Sesión, onboarding y reclamo de invitación
    ├── avatar-presets.ts    # Avatares predefinidos (SVG)
    ├── resize-image.ts       # Redimensiona la foto de perfil en el navegador
    ├── firebase.ts             # Cliente de Firebase
    ├── firebase-admin.ts        # Admin SDK (server-only)
    └── server/                   # Lógica server-side de confirmación y cierre de temporada
```

## Roadmap

- [x] Auth con GitHub y Google + onboarding por nombre de usuario
- [x] Registro y confirmación de partidos + ELO
- [x] H2H, heatmap, insignias y temporadas
- [x] Perfil editable con avatar
- [x] PWA instalable
- [ ] Notificaciones push al recibir un reto o partido pendiente
- [ ] Exportar el historial de un jugador a PDF
- [ ] Tests automatizados + CI

## Despliegue

1. Importa el repo en [Vercel](https://vercel.com)
2. Añade las mismas variables de entorno del `.env.local`, incluyendo
   `FIREBASE_SERVICE_ACCOUNT` como variable sensible
3. Añade el dominio de producción a los **dominios autorizados** de
   Firebase Authentication

## Autor

Hecho por [Jaime García](https://github.com/jaimeggr04)
