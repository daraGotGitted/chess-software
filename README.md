IS2 - Chess software

# Objetivo de la entrega
Este proyecto plantea el desarrollo de un sistema para crear salas de ajedrez y jugar partidas
entre usuarios.

# Cómo compilar y ejecutar
Crea la base de datos desde la ruta *backend/data*
`sqlite3 cp.db < schema.sql`

Desde la raíz del proyecto compila el backend `mvn package -f pom.xml` <br> 
Desde la raíz del proyecto compila y ejecuta el docker `docker compose up --build -d`

# Dependencias y versión de JDK
JDK version 27

io.javalin 7.3.0
org.slf4j 2.0.20
com.google.code.gson 2.15.0
org.xerial 3.54.1.0

# Estructura de la entrega
```
.
├── backend
│   ├── data
│   │   ├── chess.db
│   │   └── schema.sql
│   └── Dockerfile
├── docker-compose.yaml
├── frontend
│   ├── chess-frontend
│   │   ├── eslint.config.mjs
│   │   ├── jsconfig.json
│   │   ├── next.config.mjs
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── postcss.config.mjs
│   │   ├── public
│   │   │   └── pieces
│   │   │       ├── bishop_black.png
│   │   │       ├── bishop_white.png
│   │   │       ├── horse_black.png
│   │   │       ├── horse_white.png
│   │   │       ├── king_black.png
│   │   │       ├── king_white.png
│   │   │       ├── pawn_black.png
│   │   │       ├── pawn_white.png
│   │   │       ├── queen_black.png
│   │   │       ├── queen_white.png
│   │   │       ├── tower_black.png
│   │   │       └── tower_white.png
│   │   ├── README.md
│   │   └── src
│   │       └── app
│   │           ├── chessboard
│   │           │   ├── page.css
│   │           │   └── page.js
│   │           ├── favicon.ico
│   │           ├── globals.css
│   │           ├── layout.js
│   │           ├── matches
│   │           │   ├── page.css
│   │           │   └── page.js
│   │           └── page.js
│   └── Dockerfile
├── java
│   ├── Main.java
│   └── software
│       └── ulpgc
│           ├── domain
│           │   ├── exception
│           │   │   └── RoomFullException.java
│           │   ├── model
│           │   │   ├── MatchResult.java
│           │   │   ├── PlayerColor.java
│           │   │   └── Room.java
│           │   └── service
│           │       └── TurnPolicy.java
│           ├── infrastructure
│           │   └── adapter
│           │       ├── in
│           │       │   └── http
│           │       │       └── JavalinChessServer.java
│           │       └── out
│           │           ├── persistence
│           │           │   ├── SqliteConnectionProvider.java
│           │           │   ├── SqliteMatchRepository.java
│           │           │   └── SqliteRoomRepository.java
│           │           └── realtime
│           │               └── InMemoryLiveRoomRegistry.java
│           ├── port
│           │   ├── in
│           │   │   ├── CreateRoomUseCase.java
│           │   │   ├── GameSessionPort.java
│           │   │   ├── MatchQueryUseCase.java
│           │   │   ├── RoomQueryUseCase.java
│           │   │   └── SaveMatchUseCase.java
│           │   └── out
│           │       ├── LiveRoomRegistry.java
│           │       ├── MatchRepository.java
│           │       └── RoomRepository.java
│           └── service
│               ├── GameSessionService.java
│               ├── MatchQueryService.java
│               ├── RoomCommandService.java
│               └── RoomQueryService.java
├── nginx.conf
└── resources
```
# Arquitectura de sistemas
- Java backend con Javalin como servidor http
- NextJS React como frontend
- SQLite como BBDD 

# Arquitectura hexagonal del backend
Se cumple una arquitectura hexagonal para el backend basado en puertos y modelos

# Cómo ejecutar backend y frontend
El frontend puede ser ejecutado de manera independiente desde src/frontend/chess-frontend ejecutando `npm run start` previamente compilando con `npm run build`<br>
El backend puede ser ejecutado desde src/backend con `java -jar {app_name}.jar` habiendo previamente compilado con las instrucciones anteriormente mencionadas<br>

# Modelo de datos usado para usuarios, salas, partidas y movimientos

```
CREATE TABLE IF NOT EXISTS 'matches' (
    id INTEGER PRIMARY KEY,
    name TEXT,
    owner TEXT,
    opp TEXT,
    winner TEXT
);

CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY,
        name TEXT,
        owner TEXT
);
```

# Mecanismo para conectar usuarios
Los usuarios se conectan y comunican con tecnología websocket.

# Funcionamiento
<video src="https://github.com/daraGotGitted/media/raw/refs/heads/main/2026-12-12%2016-09-52.mp4" width="300" />
