# Electiva-Fi – Proyecto Final de DevOps

## 1. Descripción del proyecto

Electiva-Fi es una aplicación web de gestión de tareas desarrollada como proyecto final de la asignatura Electiva I: Introducción a DevOps del Instituto Tecnológico de las Américas (ITLA).

El proyecto integra herramientas y prácticas DevOps mediante automatización CI/CD, pruebas automatizadas, contenedores Docker, monitoreo, observabilidad y análisis de seguridad.

## 2. Objetivos

- Desarrollar una aplicación web funcional.
- Gestionar el código fuente mediante Git y GitHub.
- Automatizar pruebas y análisis de código.
- Construir y ejecutar imágenes mediante Docker.
- Implementar integración continua y despliegue continuo.
- Publicar imágenes Docker en GitHub Container Registry.
- Incorporar monitoreo de métricas y registros.
- Configurar alertas para detectar problemas de disponibilidad.
- Realizar análisis de seguridad del código fuente.

## 3. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución |
| Express.js | Backend y API REST |
| HTML, CSS y JavaScript | Frontend |
| SQLite | Base de datos |
| Jest | Pruebas automatizadas |
| Supertest | Pruebas de integración |
| ESLint | Análisis estático |
| CodeQL | Análisis de seguridad |
| Git y GitHub | Control de versiones |
| GitHub Actions | Automatización CI/CD |
| Docker | Contenedores |
| Docker Compose | Administración de servicios |
| GHCR | Almacenamiento de imágenes |
| Prometheus | Recolección de métricas |
| Grafana | Visualización de métricas y registros |
| Loki | Almacenamiento y consulta de logs |
| Promtail | Recolección y envío de logs |

## 4. Estructura del proyecto

```text
Electiva-Fi/
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── cd.yml
│       └── codeql.yml
│
├── monitoring/
│   ├── grafana/
│   │   └── provisioning/
│   │       └── datasources/
│   ├── loki/
│   │   ├── loki-config.yml
│   │   └── loki.yml
│   ├── prometheus/
│   │   ├── alerts.yml
│   │   └── prometheus.yml
│   └── promtail/
│       └── promtail-config.yml
│
├── public/
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── validators.js
│
├── tests/
│   ├── integration/
│   └── unit/
│
├── Dockerfile
├── docker-compose.yml
├── GUIA_CI_CD.md
├── MANUAL_OPERACIONES.md
├── README.md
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
| GET | `/api/tareas` | Consultar tareas |
| POST | `/api/tareas` | Crear tarea |
| PATCH | `/api/tareas/:id` | Actualizar tarea |
| DELETE | `/api/tareas/:id` | Eliminar tarea |
| GET | `/health` | Comprobar estado |
| GET | `/metrics` | Consultar métricas JSON |
| GET | `/metrics/prometheus` | Consultar métricas Prometheus |

## 6. Instalación y ejecución local

### Requisitos previos

- Node.js 22 o superior recomendado.
- npm.
- Git.
- Docker Desktop.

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

El proyecto utiliza Docker para construir y ejecutar la aplicación en un contenedor.

Características:

- Construcción por etapas.
- Dependencias de producción.
- Usuario sin privilegios root.
- Persistencia de datos mediante volumen.
- Verificación de salud del contenedor.
- Exposición del puerto 3000.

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

## 8. Integración continua (CI)

Se implementó un workflow mediante GitHub Actions.

El pipeline se ejecuta ante cambios en la rama `main`, solicitudes de integración dirigidas a dicha rama o ejecución manual.

El proceso incluye:

1. Descargar el repositorio.
2. Configurar Node.js.
3. Instalar dependencias.
4. Ejecutar pruebas automatizadas.
5. Analizar el código con ESLint.
6. Construir la imagen Docker.

El objetivo es detectar errores antes de integrar nuevos cambios al proyecto.

## 9. Despliegue continuo (CD)

Se implementó un workflow para construir y publicar imágenes Docker en GitHub Container Registry (GHCR).

El proceso incluye:

1. Descargar el repositorio.
2. Configurar Docker Buildx.
3. Autenticarse en GHCR.
4. Preparar el nombre de la imagen.
5. Construir y publicar la imagen.
6. Descargar la imagen publicada.
7. Ejecutar un contenedor de prueba.
8. Verificar la disponibilidad mediante el endpoint `/health`.
9. Limpiar el contenedor de prueba.

Imagen publicada:

```text
ghcr.io/jcbeltre/electiva-fi:latest
```

La verificación automatizada permite comprobar que la imagen publicada puede ejecutarse y que la aplicación responde correctamente.

**Nota:** Este proceso verifica la imagen mediante un contenedor temporal; no representa un despliegue permanente en un servidor de producción.

## 10. Monitoreo y observabilidad

Se incorporó una solución de monitoreo utilizando Prometheus, Grafana, Loki y Promtail.

### Prometheus

Se encarga de recolectar las métricas expuestas por la aplicación.

Endpoint:

```text
http://localhost:3000/metrics/prometheus
```

Interfaz:

http://localhost:9090

### Grafana

Permite visualizar métricas y consultar información de monitoreo mediante paneles.

Interfaz:

http://localhost:3001

### Loki

Se utiliza para almacenar y consultar los registros de la aplicación.

Interfaz:

http://localhost:3100

### Promtail

Se encarga de recolectar los registros y enviarlos a Loki.

### Alertas

Se configuraron reglas en Prometheus para identificar situaciones como:

- Aplicación no disponible.
- Errores HTTP elevados.

Entre las reglas implementadas se encuentran:

- `AplicacionNoDisponible`
- `ErroresHTTPElevados`

Las alertas permiten identificar condiciones que requieren atención.

## 11. Análisis de seguridad

### CodeQL

Se incorporó un workflow independiente:

```text
.github/workflows/codeql.yml
```

CodeQL realiza análisis automatizado del código fuente para identificar posibles problemas de seguridad.

La ejecución del workflow fue verificada desde GitHub Actions.

### Auditoría de dependencias

Se utilizó npm audit para revisar vulnerabilidades en las dependencias:

```bash
npm audit
```

También se ejecutó:

```bash
npm audit fix
```

La revisión permitió identificar vulnerabilidades moderadas relacionadas con dependencias del proyecto. Se recomienda continuar actualizando y revisando los paquetes afectados.

## 12. Pruebas automatizadas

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

En una ejecución documentada se obtuvieron 28 pruebas exitosas.

## 13. Resultados obtenidos

Durante la implementación se logró:

- Desarrollar una aplicación web funcional.
- Implementar persistencia mediante SQLite.
- Ejecutar pruebas automatizadas.
- Configurar análisis estático con ESLint.
- Construir y ejecutar la aplicación mediante Docker.
- Implementar integración continua.
- Implementar publicación automatizada de imágenes Docker.
- Verificar la ejecución de la imagen publicada.
- Incorporar endpoints de salud y métricas.
- Configurar Prometheus para recolectar métricas.
- Implementar visualización mediante Grafana.
- Incorporar Loki y Promtail para centralizar registros.
- Configurar reglas de alertas.
- Integrar análisis de seguridad con CodeQL.

## 14. Conclusión

El proyecto Electiva-Fi permitió aplicar conceptos fundamentales de DevOps mediante el desarrollo de una aplicación web y la integración de herramientas de automatización, pruebas, contenedorización, monitoreo y seguridad.

La implementación de CI/CD facilita la validación del código y la distribución de imágenes Docker. Por otra parte, Prometheus, Grafana, Loki y Promtail permiten mejorar la observabilidad de la aplicación.

Finalmente, CodeQL y npm audit incorporan prácticas de análisis de seguridad que contribuyen a mejorar la calidad del software.

---

**Asignatura:** Electiva I – Introducción a DevOps  
**Proyecto:** Electiva-Fi  
**Institución:** Instituto Tecnológico de las Américas (ITLA)  
**Repositorio:** https://github.com/jcbeltre/Electiva-Fi