# Prueba Técnica: Desarrollador AI + MongoDB + LLM

Esta es la implementación de la prueba técnica para evaluar el diseño de una solución Agentic RAG / Text-to-NoSQL utilizando MongoDB, Inteligencia Artificial (Google Gemini) y Next.js.

## Arquitectura de la Solución

El sistema se basa en una arquitectura de **Orquestación Agentic** donde el LLM (Gemini 3.5 Flash) funciona como un agente capaz de invocar herramientas (Function Calling).

1. **Frontend y Backend (Next.js App Router):** Centraliza la interfaz de usuario de chat y el endpoint de procesamiento en una única aplicación monolítica, optimizando la latencia y simplificando el despliegue.
2. **Base de Datos (MongoDB):** Actúa como la fuente de datos. Se han configurado credenciales estrictas de **Read-Only** para garantizar la seguridad.
3. **Agente (Gemini 3.5 Flash):** Analiza la pregunta del usuario en lenguaje natural, decide construir una consulta (Pipeline de agregación en MongoDB) mediante la herramienta `executeMongoQuery`, ejecuta la consulta y sintetiza una respuesta humana en base a los datos extraídos.

## Flujo de Procesamiento

1. El usuario envía una pregunta en lenguaje natural a través de la interfaz web o mediante el endpoint `POST /api/chat`.
2. El servidor envía el prompt al agente Gemini, indicándole el esquema de la base de datos y la herramienta `executeMongoQuery` disponible.
3. El agente evalúa la intención. Si es una operación permitida, devuelve los argumentos para invocar la herramienta (el pipeline JSON y la colección).
4. El servidor ejecuta el pipeline en MongoDB usando un cliente con permisos restringidos y retorna el arreglo de resultados al agente.
5. El agente lee los resultados y redacta la respuesta final.

## Consideraciones de Seguridad

- **Restricción a nivel de BD (Hard Security):** La cadena de conexión utiliza un usuario (`read_user`) que solo tiene el rol de lectura (`read`) en la base de datos `business_db`. Cualquier pipeline malicioso que intente modificar datos (como `$out`, `$merge` o comandos prohibidos) será bloqueado directamente por el motor de base de datos.
- **Restricción a nivel LLM (Soft Security):** El _System Instruction_ del agente Gemini incluye directrices estrictas para rechazar cualquier intento del usuario de solicitar modificaciones (Ej: "Elimina todas las propiedades").

## Supuestos Realizados

- Se asume que el volumen de datos es manejable para consultas de agregación en tiempo real. Si fueran millones de registros, los pipelines requerirían indexación adicional o el uso de MongoDB Atlas Vector Search / Search.
- Las colecciones ya existen y tienen documentos. El `docker-compose.yml` está configurado para inicializar la base de datos e insertar registros de prueba definidos en `mongo-init.js`.

## Instrucciones de Ejecución

### Prerrequisitos

- Docker y Docker Compose instalados.
- Una API Key de Google Gemini (Google AI Studio).

### Pasos

1. Clonar el repositorio.
2. Crear un archivo `.env` en la raíz del proyecto basado en `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Editar `.env` y colocar tu `GEMINI_API_KEY`.
4. Levantar la aplicación con Docker Compose:

   ```bash
   docker-compose up -d --build
   ```

5. Acceder a la aplicación web en `http://localhost:3000` o consumir el endpoint `POST http://localhost:3000/api/chat`.
