# Electiva-Fi – Proyecto Final de DevOps

## 1. Descripción del proyecto

Electiva-Fi es una aplicación web de gestión de tareas desarrollada como proyecto final de la asignatura Electiva I: Introducción a DevOps del Instituto Tecnológico de las Américas (ITLA).

El proyecto demuestra la integración de herramientas y prácticas DevOps mediante un pipeline de integración y despliegue continuo (CI/CD), pruebas automatizadas, contenedores Docker y monitoreo básico.

## 2. Objetivos

- Implementar una aplicación web funcional.
- Gestionar el código fuente mediante Git y GitHub.
- Automatizar pruebas y análisis de código.
- Construir imágenes mediante Docker.
- Implementar integración continua con GitHub Actions.
- Publicar imágenes Docker en GitHub Container Registry (GHCR).
- Incorporar endpoints de salud y métricas.

## 3. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución |
| Express.js | Backend y API REST |
| HTML, CSS y JavaScript | Frontend |
| SQLite | Base de datos |
| Jest | Pruebas automatizadas |
| Supertest | Pruebas de integración HTTP |
| ESLint | Análisis estático |
| Git y GitHub | Control de versiones |
| GitHub Actions | Automatización CI/CD |
| Docker | Contenedores |
| Docker Compose | Administración de servicios |
| GHCR | Almacenamiento de imágenes Docker |

## 4. Estructura del proyecto

```text
Electiva-Fi/
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── cd.yml
│
├── public/
│   └── index.html
│
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── validators.js
│
├── tests/
│   ├── integration/
│   │   ├── metricas.test.js
│   │   └── tareas.test.js
│   │
│   └── unit/
│       └── validators.test.js
│
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── eslint.config.js
└── package.json
```

## 5. Funcionalidades de la aplicación

La aplicación permite:

- Registrar tareas.
- Consultar la lista de tareas.
- Editar títulos.
- Marcar tareas como completadas.
- Eliminar tareas.
- Validar los datos introducidos.
- Almacenar información en SQLite.

### Endpoints principales

| Método | Endpoint | Función |
|---|---|---|
| GET | /api/tareas | Consultar tareas |
| POST | /api/tareas | Crear tarea |
| PATCH | /api/tareas/:id | Actualizar tarea |
| DELETE | /api/tareas/:id | Eliminar tarea |
| GET | /health | Comprobar estado |
| GET | /metrics | Consultar métricas JSON |
| GET | /metrics/prometheus | Consultar métricas Prometheus |

## 6. Instalación y ejecución local

### Requisitos previos

- Node.js 22 o superior recomendado.
- npm.
- Git.
- Docker Desktop (para ejecutar la versión contenerizada).

### Clonar el repositorio

```bash
git clone https://github.com/jcbeltre/Electiva-Fi.git
cd Electiva-Fi
```

### Instalar dependencias

```bash
npm install
```

### Ejecutar las pruebas

```bash
npm test
```

### Ejecutar análisis estático

```bash
npm run lint
```

### Iniciar la aplicación

```bash
npm start
```

La aplicación estará disponible en:

http://localhost:3000

## 7. Implementación de Docker

El proyecto utiliza un Dockerfile con construcción por etapas para generar una imagen de producción.

Características:

- Imagen base de Node.js.
- Instalación de dependencias de producción.
- Usuario sin privilegios root.
- Persistencia de datos mediante volumen.
- Verificación de salud del contenedor.
- Exposición del puerto 3000.

### Construir la imagen

```bash
docker build -t electiva-fi-app .
```

### Ejecutar con Docker Compose

```bash
docker compose up -d --build
```

### Consultar contenedores

```bash
docker compose ps
```

### Consultar registros

```bash
docker compose logs -f app
```

### Detener servicios

```bash
docker compose down
```

## 8. Pipeline de integración continua (CI)

Se implementó un flujo de trabajo utilizando GitHub Actions.

El pipeline se ejecuta cuando se realizan cambios en la rama main, cuando se crean solicitudes de integración hacia dicha rama o mediante ejecución manual.

El proceso incluye:

1. Descargar el repositorio.
2. Configurar Node.js.
3. Instalar dependencias.
4. Ejecutar pruebas automatizadas.
5. Analizar el código con ESLint.
6. Construir la imagen Docker.
7. Finalizar la ejecución.

El objetivo es detectar errores antes de integrar nuevos cambios al proyecto.

## 9. Pipeline de despliegue continuo (CD)

Se implementó un segundo workflow para publicar imágenes Docker en GitHub Container Registry (GHCR).

El proceso incluye:

1. Descargar el repositorio.
2. Configurar Docker Buildx.
3. Autenticarse en GHCR utilizando un secreto de GitHub.
4. Preparar el nombre de la imagen.
5. Construir y publicar la imagen Docker.

Imagen publicada:

```text
ghcr.io/jcbeltre/electiva-fi:latest
```

## 10. Monitoreo y observabilidad

La aplicación incorpora mecanismos básicos de monitoreo.

### Endpoint de salud

```text
GET /health
```

Permite verificar que el servidor se encuentra operativo.

### Métricas JSON

```text
GET /metrics
```

Proporciona información sobre:

- Solicitudes recibidas.
- Errores del servidor.
- Cantidad de tareas.
- Tiempo de actividad.

### Métricas Prometheus

```text
GET /metrics/prometheus
```

Expone métricas en formato compatible con Prometheus.

### Registro de eventos

La aplicación genera registros JSON que incluyen:

- Nivel del evento.
- Método HTTP.
- Ruta solicitada.
- Código de respuesta.
- Tiempo de procesamiento.

## 11. Pruebas automatizadas

Se implementaron pruebas unitarias y de integración utilizando Jest y Supertest.

Las pruebas verifican:

- Validación de títulos.
- Validación de identificadores.
- Creación de tareas.
- Consulta de tareas.
- Actualización de tareas.
- Eliminación de tareas.
- Persistencia de información.
- Funcionamiento de endpoints de monitoreo.
- Manejo de errores.

En la última ejecución documentada se obtuvieron 28 pruebas exitosas.

## 12. Resultados obtenidos

Durante la implementación se logró:

- Desarrollar una aplicación web funcional.
- Implementar persistencia mediante SQLite.
- Ejecutar pruebas automatizadas exitosamente.
- Configurar análisis estático con ESLint.
- Construir y ejecutar la aplicación mediante Docker.
- Implementar un pipeline CI exitoso.
- Implementar un pipeline CD exitoso.
- Publicar la imagen Docker en GHCR.
- Incorporar endpoints de salud y métricas.

## 13. Conclusión

El proyecto permitió aplicar los principales conceptos de DevOps mediante la integración de herramientas de desarrollo, automatización, pruebas, contenedorización y despliegue continuo.

La implementación demuestra cómo automatizar diferentes etapas del ciclo de vida de una aplicación, mejorar la calidad del código y facilitar la distribución de versiones mediante imágenes Docker.

---

**Asignatura:** Electiva I – Introducción a DevOps  
**Proyecto:** Electiva-Fi  
**Repositorio:** https://github.com/jcbeltre/Electiva-Fi  
**Institución:** Instituto Tecnológico de las Américas (ITLA)