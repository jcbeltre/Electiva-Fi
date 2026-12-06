# GUÍA DE INTEGRACIÓN Y DESPLIEGUE CONTINUO (CI/CD)

## Proyecto Electiva-Fi – Introducción a DevOps

## 1. Introducción

Esta guía documenta la implementación de integración continua (CI), despliegue continuo (CD) y análisis de seguridad del proyecto Electiva-Fi.

Se utilizaron GitHub Actions y Docker para automatizar las pruebas, el análisis del código, la construcción de imágenes, su publicación en GitHub Container Registry (GHCR) y la verificación de disponibilidad de la aplicación mediante el endpoint `/health`.

También se incorporó CodeQL para realizar análisis automatizado del código fuente.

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
| CodeQL | Análisis de seguridad del código |
| Docker | Construcción y ejecución de contenedores |
| Docker Buildx | Construcción de imágenes |
| GHCR | Almacenamiento de imágenes Docker |

## 3. Estructura de los workflows

Los archivos de automatización se encuentran en:

```text
.github/
└── workflows/
    ├── ci.yml
    ├── cd.yml
    └── codeql.yml
```

Cada archivo tiene una responsabilidad específica:

- `ci.yml`: integración continua, pruebas automatizadas, análisis ESLint y construcción de imagen.
- `cd.yml`: construcción, publicación de la imagen Docker y verificación de disponibilidad.
- `codeql.yml`: análisis de seguridad del código fuente.

## 4. Integración continua (CI)

La integración continua permite ejecutar automáticamente diferentes verificaciones cuando se realizan cambios en el repositorio.

### 4.1 Configuración

El workflow se identifica como:

```yaml
name: CI - Electiva Fi
```

Se configura para ejecutarse mediante:

- Push a la rama `main`.
- Pull requests dirigidos a `main`.
- Ejecución manual mediante `workflow_dispatch`.

### 4.2 Etapas del pipeline

**Etapa 1. Descargar repositorio**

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

Construye la imagen Docker del proyecto para comprobar que puede generarse correctamente.

**Etapa 7. Finalizar pipeline**

El workflow confirma la finalización del proceso cuando todas las etapas se ejecutan correctamente.

## 5. Despliegue continuo (CD)

El segundo workflow automatiza la construcción y publicación de la imagen Docker en GitHub Container Registry.

Además, se incorporó una etapa de verificación para comprobar que la imagen publicada puede ejecutarse y que la aplicación responde correctamente.

### 5.1 Configuración

Archivo:

```text
.github/workflows/cd.yml
```

Nombre del workflow:

```yaml
name: CD - Electiva Fi
```

El proceso se ejecuta cuando se realizan cambios en la rama `main` o mediante ejecución manual.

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

Construye la imagen y la publica en GHCR con la etiqueta `latest`.

**Etapa 6. Descargar imagen publicada**

```yaml
- name: Descargar imagen publicada
  run: docker pull ${{ steps.imagen.outputs.nombre }}:latest
```

Descarga la imagen que acaba de publicarse para comprobar que está disponible.

**Etapa 7. Ejecutar contenedor para verificar**

```yaml
- name: Ejecutar contenedor para verificar
  run: docker run -d --name electiva-fi-cd -p 3000:3000 ${{ steps.imagen.outputs.nombre }}:latest
```

Inicia un contenedor utilizando la imagen publicada.

**Etapa 8. Verificar disponibilidad de la aplicación**

```yaml
- name: Verificar disponibilidad de la aplicación
  run: |
    for i in {1..30}; do
      if curl -fsS http://localhost:3000/health; then
        echo "Aplicación disponible correctamente"
        exit 0
      fi
      echo "Esperando que la aplicación inicie..."
      sleep 2
    done
    echo "La aplicación no respondió"
    docker logs electiva-fi-cd
    exit 1
```

Realiza intentos de conexión al endpoint `/health` para comprobar que la aplicación responde correctamente.

Si la aplicación no responde después de los intentos establecidos, el proceso finaliza con error.

**Etapa 9. Limpiar contenedor de prueba**

```yaml
- name: Limpiar contenedor de prueba
  if: always()
  run: docker rm -f electiva-fi-cd || true
```

Elimina el contenedor utilizado durante la verificación, incluso si alguna etapa anterior falla.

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

Para consultar la imagen se puede acceder a la sección Packages del repositorio correspondiente.

## 8. Análisis de seguridad con CodeQL

Se incorporó un workflow independiente para realizar análisis automatizado del código fuente.

Archivo:

```text
.github/workflows/codeql.yml
```

CodeQL permite identificar posibles vulnerabilidades y problemas de seguridad mediante el análisis del código.

Durante la implementación se ejecutó el workflow `CodeQL Security Analysis` desde GitHub Actions.

El resultado de la ejecución fue exitoso. En la sección Code scanning del repositorio no se mostraban alertas abiertas al momento de la verificación.

## 9. Auditoría de dependencias con npm audit

Se ejecutó el comando:

```powershell
npm audit
```

La revisión inicial identificó 18 vulnerabilidades de severidad moderada relacionadas con dependencias del proyecto.

Posteriormente se ejecutó:

```powershell
npm audit fix
```

El comando actualizó las dependencias que podían corregirse sin aplicar los cambios forzados.

La revisión todavía mostró vulnerabilidades moderadas relacionadas con dependencias de Jest y glob. Por tanto, se recomienda continuar revisando las versiones afectadas y sus posibles actualizaciones.

También se ejecutaron nuevamente las pruebas automatizadas, obteniendo 28 pruebas exitosas.

## 10. Verificación de los pipelines

Para comprobar los resultados:

1. Ingresar al repositorio Electiva-Fi.
2. Seleccionar la pestaña Actions.
3. Identificar el workflow que se desea revisar.
4. Abrir la ejecución correspondiente.
5. Verificar el estado de cada etapa.

Durante la implementación se obtuvieron los siguientes resultados:

| Proceso | Resultado |
|---|---|
| Pipeline CI | Exitoso |
| Pruebas automatizadas | Exitoso |
| Análisis ESLint | Exitoso |
| Construcción Docker | Exitoso |
| Pipeline CD | Exitoso |
| Publicación en GHCR | Exitoso |
| Descarga de imagen publicada | Exitoso |
| Ejecución del contenedor de prueba | Exitoso |
| Verificación del endpoint `/health` | Exitoso |
| Análisis CodeQL | Exitoso |

### Evidencias de ejecución

En GitHub Actions se verificaron ejecuciones exitosas de los workflows:

- CI - Electiva Fi.
- CD - Electiva Fi.
- CodeQL Security Analysis.

En el workflow de CD se confirmó que las etapas de descarga de imagen, ejecución del contenedor y verificación de disponibilidad finalizaron correctamente.

## 11. Flujo general de CI/CD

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
Descarga de imagen publicada
     |
     v
Ejecución del contenedor de prueba
     |
     v
Verificación del endpoint /health
     |
     v
Limpieza del contenedor
```

De forma complementaria, CodeQL realiza el análisis de seguridad del código fuente.

## 12. Conclusión

La implementación de CI/CD en Electiva-Fi permitió automatizar procesos importantes del ciclo de desarrollo de software.

La integración de GitHub Actions, Docker y GHCR facilita la validación del código, la construcción de imágenes, la publicación de versiones y la verificación automatizada de la disponibilidad de la aplicación.

Asimismo, la incorporación de CodeQL y la auditoría de dependencias fortalecen el proceso de revisión de seguridad.

De esta manera, el proyecto aplica principios fundamentales de DevOps orientados a mejorar la calidad, la automatización, la seguridad y la distribución del software.

**Nota:** El pipeline CD publica la imagen Docker y verifica su ejecución en un contenedor temporal. Esta implementación no representa todavía un despliegue permanente en un servidor de producción.

---

**Proyecto:** Electiva-Fi  
**Asignatura:** Electiva I – Introducción a DevOps  
**Institución:** Instituto Tecnológico de las Américas (ITLA)  
**Repositorio:** https://github.com/jcbeltre/Electiva-Fi