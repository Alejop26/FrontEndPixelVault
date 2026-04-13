# 🎮 PixelVault — Plataforma de Videojuegos Arcade

Plataforma gaming full-stack con 4 juegos clásicos, ranking por juego y autenticación segura.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, React Router v6, Bootstrap 5, Canvas API |
| Backend | Node.js, Express 4, JWT, bcryptjs, Helmet |
| Base de datos | MongoDB Atlas (colecciones: `users`, `scores`) |
| Seguridad | JWT, bcrypt salt-12, Helmet, Rate limiting, Account lockout |

---

## Juegos incluidos

| Juego | Descripción |
|-------|-------------|
| 🐍 Snake | Come manzanas, crece, no te choques |
| 🟦 Tetris | Encaja piezas, limpia filas |
| 💣 Buscaminas | Encuentra las minas sin explotar ninguna (3 dificultades) |
| 🧱 Breakout | Destruye todos los bloques con la paleta |

---

## ⚙️ Configuración MongoDB Atlas

### 1. Crear cluster gratuito
1. Ve a https://www.mongodb.com/cloud/atlas
2. Create Cluster → **M0 Free** → elige región
3. Espera ~2 minutos

### 2. Crear usuario
```
Atlas → Security → Database Access → Add New Database User
  Username: pixelvault_admin
  Password: (contraseña segura, guárdala)
  Role: Atlas admin
```

### 3. Whitelist IP
```
Atlas → Security → Network Access → Add IP Address
  → "Allow access from anywhere" (0.0.0.0/0) para desarrollo
```

### 4. Obtener URI
```
Atlas → Clusters → Connect → Drivers → Node.js 5.5+
Copia el string: mongodb+srv://pixelvault_admin:<password>@cluster0.XXXXX.mongodb.net/
```

### 5. Configurar .env
```bash
cd backend
cp .env.example .env
# Edita .env y pega tu MONGO_URI y cambia JWT_SECRET
```

---

## 🚀 Instalación

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev
# → http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm install
npm start
# → http://localhost:3000
```

---

## 🔗 Endpoints API

### Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/auth/register | Crear cuenta |
| POST | /api/auth/login | Login → JWT |
| GET | /api/auth/me | Perfil propio (🔒) |
| PUT | /api/auth/profile | Actualizar avatar (🔒) |

### Scores
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/scores | Guardar score (🔒) |
| GET | /api/scores/leaderboard?game=snake | Ranking por juego |
| GET | /api/scores/me | Mis scores por juego (🔒) |
| GET | /api/scores/stats | Stats globales |

---

## 🔐 Seguridad

| Capa | Medida |
|------|--------|
| Contraseñas | bcrypt salt-12 |
| Tokens | JWT firmado, expira en 7 días |
| HTTP Headers | Helmet (XSS, HSTS, CSP) |
| Rate limiting auth | **10 intentos / 15 min** |
| Rate limiting scores | 30 req / min |
| Account lockout | Bloqueo 15 min tras 5 intentos fallidos |
| Validación | express-validator en todos los inputs |
| CORS | Solo acepta el origin del frontend |
| Body size | Límite de 10KB |
| NoSQL injection | Mongoose sanitiza automáticamente |

---

## 🌐 Deploy

### Backend → Render
1. Sube `backend/` a GitHub
2. New Web Service → conecta repo
3. Build: `npm install` / Start: `npm start`
4. Agrega las variables de entorno

### Frontend → Vercel
1. Sube `frontend/` a GitHub
2. Import Project en Vercel
3. Cambia en `src/services/api.js`:
   ```js
   baseURL: 'https://tu-backend.onrender.com/api'
   ```
