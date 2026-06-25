# PRUEBA TÉCNICA - DESARROLLADOR AI + MONGODB + LLM

## Objetivo

Evaluar la capacidad de diseñar e implementar una solución que permita responder preguntas de negocio en lenguaje natural utilizando Inteligencia Artificial y MongoDB.

## Contexto

Estamos construyendo una solución donde los usuarios pueden realizar preguntas de negocio sobre información almacenada en MongoDB. La solución debe interpretar la pregunta del usuario, consultar la información correspondiente y devolver una respuesta comprensible.

## Modelo de Datos

### Collection: `Properties`

````text
File saved to prueba-tecnica-desarrollador-ai-mongodb-llm.md

```json
{
  "id": "P001",
  "name": "Property A",
  "city": "Bogotá",
  "status": "Active"
}

````

### Collection: `Resources`

```json
{
  "_id": "R001",
  "name": "Resource 1",
  "propertyId": "P001",
  "status": "Available"
}
```

### Collection: `Documents`

```json
{
  "_id": "D001",
  "propertyId": "P001",
  "type": "Lease",
  "status": "Active"
}
```

---

## Requerimiento

Construir una API que permita realizar consultas en lenguaje natural sobre la información almacenada en MongoDB.

### Endpoint

- **Method:** `POST`
- **Path:** `/chat`

#### Request

```json
{
  "question": "¿Cuántos recursos tiene la propiedad Property A?"
}
```

#### Response

```json
{
  "answer": "La propiedad Property A tiene 15 recursos."
}
```

### Ejemplos de preguntas

La solución debe ser capaz de responder preguntas similares a las siguientes:

- ¿Cuántas propiedades activas existen?
- ¿Cuántos recursos tiene la propiedad Property A?
- ¿Qué propiedades tienen más recursos asignados?
- ¿Cuántos documentos activos existen?
- ¿Qué propiedades no tienen recursos asignados?
- ¿Cuántos recursos disponibles existen por ciudad?

## Requisitos Técnicos

1. **Base de Datos:** Utilizar MongoDB como base de datos.
2. **Modelo LLM:** Utilizar un modelo LLM (OpenAI, Claude, Gemini o equivalente).
3. **Permisos:** Permitir únicamente operaciones de lectura.
4. **Manejo de Errores:** Manejar adecuadamente errores y respuestas inválidas.
5. **Documentación:** Documentar la arquitectura y decisiones técnicas adoptadas.

---

## Restricciones

La solución **no debe permitir** operaciones de escritura, actualización o eliminación. Por ejemplo, solicitudes como:

- _Elimina todas las propiedades._
- _Borra todos los documentos._
- _Actualiza el estado de todos los recursos._

Deben ser rotundamente **rechazadas** por el sistema.

## Entregables

### 1. Código Fuente

- Repositorio Git con el proyecto completo.

### 2. Docker

- La aplicación debe poder ejecutarse mediante:

```bash
docker compose up

```

### 3. README

Debe incluir:

- Arquitectura de la solución.
- Flujo de procesamiento de preguntas.
- Supuestos realizados.
- Instrucciones de ejecución.
- Consideraciones de seguridad.

## Tiempo Estimado

- Máximo **4 horas**.

---

## Evaluación

- **Arquitectura y Diseño (30%)**
- Diseño de la solución.
- Escalabilidad.
- Mantenibilidad.

- **Integración con LLM (25%)**
- Uso adecuado del modelo.
- Interpretación de preguntas.
- Manejo de respuestas.

- **MongoDB (25%)**
- Consultas.
- Aggregations.
- Relaciones entre colecciones.

- **Calidad de Código (10%)**
- Organización.
- Buenas prácticas.
- Manejo de errores.

- **Docker y Documentación (10%)**
- Facilidad de ejecución.
- Claridad de documentación.

## Sustentación Técnica

Durante la revisión se realizarán preguntas relacionadas con:

- Arquitectura implementada.
- Conversión de preguntas a consultas MongoDB.
- Validación de seguridad.
- Manejo de errores.
- Escalabilidad.
- Incorporación de nuevas colecciones y nuevos requerimientos.

> **Objetivo Final:** El objetivo es comprender las decisiones tomadas y la capacidad de evolución de la solución.
> """
