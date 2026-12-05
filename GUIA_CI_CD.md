# GUÍA DE INTEGRACIÓN Y DESPLIEGUE CONTINUO (CI/CD)
## Proyecto Electiva-Fi – Introducción a DevOps

## 1. Introducción

Esta guía documenta la implementación de integración continua (CI) y despliegue continuo (CD) del proyecto Electiva-Fi.

Se utilizaron GitHub Actions y Docker para automatizar las pruebas, el análisis del código, la construcción de imágenes y su publicación en GitHub Container Registry (GHCR).

## 2. Herramientas utilizadas

| Herramienta | Función |
|---|---|
| Git | Control de versiones |
| GitHub | Administración del repositorio |
| GitHub Actions | Automatización de workflows |
| Node.js 22 | Entorno de ejecución |
| npm | Administración de dependencias |
| Jest | Pruebas automatizadas |
| ESLint | Análisis estático |
| Docker | Construcción de imágenes |
| Docker Buildx | Construcción de imágenes |
| GHCR | Almacenamiento de imágenes |

## 3. Estructura de los workflows

Los archivos de automatización se encuentran en:

```text
.github/
└── workflows/
    ├── ci.yml
    └── cd.yml
```

Cada archivo tiene una responsabilidad específica:

- ci.yml: integración continua, pruebas y construcción.
- cd.yml: construcción y publicación de la imagen Docker.

## 4. Integración continua (CI)

La integración continua permite ejecutar automáticamente diferentes verificaciones cuando se realizan cambios en el repositorio.

### 4.1 Configuración

El workflow se identifica como:

```yaml
name: CI - Electiva Fi
```

Se configura para ejecutarse mediante:

- Push a la rama main.
- Pull requests dirigidos a main.
- Ejecución manual mediante workflow_dispatch.

### 4.2 Etapas del pipeline

**Etapa 1. Descargar repositorio**

Se utiliza:

```yaml
uses: actions/checkout@v4
```

Permite obtener el código fuente del proyecto.

**Etapa 2. Configurar Node.js**

```yaml
uses: actions/setup-node@v4
with:
  node-version: 22
```

Prepara el entorno de ejecución.

**Etapa 3. Instalar dependencias**

```yaml
run: npm install
```

Instala las dependencias necesarias para ejecutar la aplicación y sus pruebas.

**Etapa 4. Ejecutar pruebas automatizadas**

```yaml
run: npm test
```

Comprueba el funcionamiento del proyecto mediante las pruebas configuradas.

**Etapa 5. Analizar código con ESLint**

```yaml
run: npm run lint
```

Verifica el código fuente e identifica posibles problemas de calidad.

**Etapa 6. Construir imagen Docker**

```yaml
run: docker build -t electiva-fi-app:ci .
```

Construye la imagen Docker del proyecto.

**Etapa 7. Finalizar pipeline**

```yaml
run: echo "Pipeline CI ejecutado correctamente"
```

Confirma la finalización del proceso.

## 5. Despliegue continuo (CD)

El segundo workflow automatiza la construcción y publicación de la imagen Docker en GitHub Container Registry.

### 5.1 Configuración

Archivo:

```text
.github/workflows/cd.yml
```

Nombre del workflow:

```yaml
name: CD - Electiva Fi
```

El proceso utiliza GitHub Actions para publicar la imagen del proyecto.

### 5.2 Etapas del pipeline

**Etapa 1. Descargar repositorio**

```yaml
uses: actions/checkout@v4
```

Obtiene el código fuente.

**Etapa 2. Configurar Docker Buildx**

```yaml
uses: docker/setup-buildx-action@v3
```

Prepara el entorno de construcción de imágenes Docker.

**Etapa 3. Iniciar sesión en GHCR**

```yaml
uses: docker/login-action@v3
with:
  registry: ghcr.io
  username: ${{ github.actor }}
  password: ${{ secrets.GITHUB_TOKEN }}
```

Permite autenticarse en GitHub Container Registry utilizando el token proporcionado por GitHub Actions.

**Etapa 4. Preparar nombre de imagen**

Se genera el nombre de la imagen utilizando las variables del repositorio:

```text
ghcr.io/jcbeltre/electiva-fi
```

**Etapa 5. Construir y publicar imagen**

```yaml
uses: docker/build-push-action@v6
with:
  context: .
  push: true
  tags: ${{ steps.imagen.outputs.nombre }}:latest
```

Construye la imagen y la publica en GHCR con la etiqueta latest.

## 6. Configuración de permisos

El workflow de publicación utiliza permisos para acceder al repositorio y publicar paquetes.

```yaml
permissions:
  contents: read
  packages: write
```

Estos permisos permiten:

- Leer el contenido del repositorio.
- Publicar imágenes en GitHub Container Registry.

## 7. Imagen Docker publicada

El proyecto cuenta con una imagen publicada en GitHub Container Registry.

**Repositorio de la imagen:**

```text
ghcr.io/jcbeltre/electiva-fi
```

**Etiqueta:**

```text
latest
```

Para consultar la imagen se puede acceder a la sección Packages del perfil o repositorio correspondiente.

## 8. Verificación de los pipelines

Para comprobar los resultados:

1. Ingresar al repositorio Electiva-Fi.
2. Seleccionar la pestaña Actions.
3. Identificar el workflow que se desea revisar.
4. Abrir la ejecución correspondiente.
5. Verificar el estado de cada etapa.

Los estados permiten identificar si las actividades finalizaron correctamente.

### Evidencias de ejecución

Durante la implementación se obtuvieron los siguientes resultados:

| Proceso | Resultado |
|---|---|
| Pipeline CI | Exitoso |
| Descargar repositorio | Exitoso |
| Configurar Node.js | Exitoso |
| Instalar dependencias | Exitoso |
| Pruebas automatizadas | Exitoso |
| Análisis ESLint | Exitoso |
| Construcción Docker | Exitoso |
| Pipeline CD | Exitoso |
| Publicación en GHCR | Exitoso |

## 9. Advertencias identificadas

Durante las ejecuciones se identificó una advertencia relacionada con la versión de Node.js 20 utilizada internamente por algunas acciones de GitHub.

La advertencia no impidió completar los pipelines, pero se recomienda mantener actualizadas las acciones utilizadas para evitar problemas de compatibilidad futuros.

## 10. Flujo general de CI/CD

El proceso implementado sigue esta secuencia:

```text
Desarrollador
     |
     v
Cambios en el código
     |
     v
Git Push a GitHub
     |
     v
GitHub Actions - CI
     |
     v
Instalación de dependencias
     |
     v
Pruebas automatizadas
     |
     v
Análisis ESLint
     |
     v
Construcción Docker
     |
     v
GitHub Actions - CD
     |
     v
Publicación en GHCR
     |
     v
Imagen Docker disponible
```

## 11. Conclusión

La implementación de CI/CD en Electiva-Fi permitió automatizar procesos importantes del ciclo de desarrollo de software.

La integración de GitHub Actions, Docker y GHCR facilita la validación del código, la construcción de imágenes y la publicación de versiones del proyecto.

De esta manera, se aplican principios fundamentales de DevOps orientados a mejorar la calidad, la automatización y la distribución del software.

---

**Proyecto:** Electiva-Fi  
**Asignatura:** Electiva I – Introducción a DevOps  
**Institución:** Instituto Tecnológico de las Américas (ITLA)  
**Repositorio:** https://github.com/jcbeltre/Electiva-Fi