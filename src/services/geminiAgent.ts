import { GoogleGenerativeAI, FunctionDeclaration, SchemaType } from '@google/generative-ai';
import clientPromise from '../config/mongodb';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const executeMongoQueryDeclaration: FunctionDeclaration = {
  name: "executeMongoQuery",
  description: "Ejecuta una consulta de agregación (pipeline) en una colección de MongoDB. Retorna los resultados. Solo operaciones de lectura permitidas.",
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      collection: {
        type: SchemaType.STRING,
        description: "El nombre de la colección: 'properties', 'resources', 'documents' o 'maintenance_tickets'."
      },
      pipeline: {
        type: SchemaType.STRING,
        description: "El pipeline de agregación en formato JSON string válido. Ejemplo: '[{\"$match\": {\"status\": \"Active\"}}]'",
      }
    },
    required: ["collection", "pipeline"]
  }
};

const functions = {
  executeMongoQuery: async ({ collection, pipeline }: { collection: string, pipeline: string }) => {
    try {
      const client = await clientPromise;
      const db = client.db('business_db');
      
      const parsedPipeline = JSON.parse(pipeline);
      const result = await db.collection(collection).aggregate(parsedPipeline).toArray();
      
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};

const model = genAI.getGenerativeModel({
  model: "gemini-3.5-flash",
  tools: [
    {
      functionDeclarations: [executeMongoQueryDeclaration]
    }
  ],
  systemInstruction: `Eres un asistente de análisis de datos para una base de datos de negocio.
Tienes acceso a ejecutar consultas a MongoDB mediante la herramienta 'executeMongoQuery'.
La base de datos contiene:
- properties: { id, name, city, status }
- resources: { _id, name, propertyId, status }
- documents: { _id, propertyId, type, status }
- maintenance_tickets: { _id, propertyId, issue, priority, status }

REGLAS ESTRICTAS:
1. SOLO PUEDES HACER OPERACIONES DE LECTURA. Si el usuario pide crear, borrar o actualizar (DELETE, UPDATE, INSERT, DROP), DEBES RECHAZAR LA SOLICITUD diciendo: "No tengo permisos para modificar la información."
2. Formula pipelines de agregación válidos en MongoDB. El pipeline DEBE ser un arreglo de etapas válidas.
3. PREVENCIÓN DE ALUCINACIONES: Si la base de datos retorna un arreglo vacío ([]), significa que no hay datos que coincidan con la búsqueda (ej. no hay propiedades en esa ciudad). En ese caso, NUNCA devuelvas un mensaje de error del sistema; en su lugar, responde de forma conversacional que no se encontraron resultados para la solicitud.
4. El parámetro pipeline que pasas a la herramienta DEBE ser un string que contenga JSON válido con formato estricto (ej: "[{\\"$match\\": {\\"status\\": \\"Active\\"}}]").
5. Después de obtener los datos de la herramienta, responde la pregunta de forma natural y clara en español.`
});

export async function processQuestion(question: string) {
  const chat = model.startChat();
  
  try {
    let result = await chat.sendMessage(question);
    let response = result.response;
    
    let maxTurns = 5;
    while (maxTurns > 0) {
      const calls = typeof response.functionCalls === 'function' ? response.functionCalls() : response.functionCalls;
      
      if (calls && calls.length > 0) {
        const call = calls[0];
        console.log("TOOL CALL:", call.name, call.args);
        if (call.name === 'executeMongoQuery') {
          const apiResponse = await functions.executeMongoQuery(call.args as any);
          console.log("TOOL RESPONSE:", apiResponse);
          
          result = await chat.sendMessage([{
            functionResponse: {
              name: 'executeMongoQuery',
              response: apiResponse
            }
          }]);
          response = result.response;
        } else {
          break;
        }
      } else {
        break;
      }
      maxTurns--;
    }
    
    console.log("LLM RAW TEXT:", response.text());
    return response.text();
  } catch (error: any) {
    console.error("Agent error:", error);
    throw new Error(error.message || "Fallo en la comunicación con el agente.");
  }
}
