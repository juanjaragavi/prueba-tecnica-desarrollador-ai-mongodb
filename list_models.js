const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
async function run() {
  // We can't list models using the current SDK easily if not implemented, but wait, we can just use REST API.
}
run();
