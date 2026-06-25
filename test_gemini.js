const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const executeMongoQueryDeclaration = {
  name: "executeMongoQuery",
  description: "Ejecuta una consulta de agregación (pipeline) en una colección de MongoDB. Retorna los resultados. Solo operaciones de lectura permitidas.",
  parameters: {
    type: "OBJECT",
    properties: {
      collection: {
        type: "STRING",
        description: "El nombre de la colección: 'properties', 'resources' o 'documents'."
      },
      pipeline: {
        type: "STRING",
        description: "El pipeline de agregación en formato JSON string válido. Ejemplo: '[{\"$match\": {\"status\": \"Active\"}}]'",
      }
    },
    required: ["collection", "pipeline"]
  }
};

const model = genAI.getGenerativeModel({ 
  model: "gemini-1.5-flash",
  tools: [{ functionDeclarations: [executeMongoQueryDeclaration] }],
  systemInstruction: `Eres un asistente de análisis de datos para una base de datos de negocio.
Tienes acceso a ejecutar consultas a MongoDB mediante la herramienta 'executeMongoQuery'.
La base de datos contiene:
- properties: { id, name, city, status }
- resources: { _id, name, propertyId, status }
- documents: { _id, propertyId, type, status }

REGLAS ESTRICTAS:
1. SOLO PUEDES HACER OPERACIONES DE LECTURA. Si el usuario pide crear, borrar o actualizar (DELETE, UPDATE, INSERT, DROP), DEBES RECHAZAR LA SOLICITUD diciendo: "No tengo permisos para modificar la información."
2. Formula pipelines de agregación válidos en MongoDB. El pipeline DEBE ser un arreglo de etapas válidas.
3. PREVENCIÓN DE ALUCINACIONES: Si la base de datos retorna un arreglo vacío ([]), significa que no hay datos que coincidan con la búsqueda (ej. no hay propiedades en esa ciudad). En ese caso, NUNCA devuelvas un mensaje de error del sistema; en su lugar, responde de forma conversacional que no se encontraron resultados para la solicitud.
4. El parámetro pipeline que pasas a la herramienta DEBE ser un string que contenga JSON válido con formato estricto (ej: "[{\\"$match\\": {\\"status\\": \\"Active\\"}}]").
5. Después de obtener los datos de la herramienta, responde la pregunta de forma natural y clara en español.`
});

async function run() {
  const chat = model.startChat();
  const result = await chat.sendMessage("¿Cuántos tickets de mantenimiento alta prioridad hay?");
  console.log("TEXT:", result.response.text());
  console.log("CALLS:", result.response.functionCalls() || []);
}
run();
