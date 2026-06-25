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
        description: "El nombre de la colección: 'properties', 'resources' o 'documents'."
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

REGLAS ESTRICTAS:
1. SOLO PUEDES HACER OPERACIONES DE LECTURA. Si el usuario pide crear, borrar o actualizar (DELETE, UPDATE, INSERT, DROP), DEBES RECHAZAR LA SOLICITUD diciendo: "No tengo permisos para modificar la información."
2. Formula pipelines de agregación válidos en MongoDB.
3. Realiza los $lookup necesarios para responder a preguntas que relacionen colecciones (ej: recursos de una propiedad usan propertyId -> id, documentos de una propiedad usan propertyId -> id).
4. El parámetro pipeline que pasas a la herramienta DEBE ser un string que contenga JSON válido (ej: "[{\\"$match\\": {\\"status\\": \\"Active\\"}}]" ).
5. Después de obtener los datos de la herramienta, responde la pregunta de forma natural y clara en español.`
});

export async function processQuestion(question: string) {
  const chat = model.startChat();
  
  const result = await chat.sendMessage(question);
  let response = result.response;
  
  const calls = typeof response.functionCalls === 'function' ? response.functionCalls() : response.functionCalls;
  
  if (calls && calls.length > 0) {
    const call = calls[0];
    if (call.name === 'executeMongoQuery') {
      const apiResponse = await functions.executeMongoQuery(call.args as any);
      
      const finalResult = await chat.sendMessage([{
        functionResponse: {
          name: 'executeMongoQuery',
          response: apiResponse
        }
      }]);
      
      return finalResult.response.text();
    }
  }
  
  return response.text();
}
