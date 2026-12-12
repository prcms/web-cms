import { GoogleGenAI } from '@google/genai';
import { getEnv } from '../config/env.js';
import { Errors, ERROR_CODES } from '../utils/errors.js';

/**
 * Gemini API service (FR-126 to FR-135, BR-072 to BR-077, NFR-012, NFR-013).
 * - Uses official @google/genai SDK only through the Express back end.
 * - Never connects to MySQL; never receives student/clearance records (only question text or approved public docs).
 * - Reads GEMINI_API_KEY, GEMINI_MODEL, GEMINI_FILE_SEARCH_STORE from environment only.
 */
function createClient({ env = getEnv(), client = null } = {}) {
  if (client) return client;
  if (!env.GEMINI_API_KEY) {
    throw Errors.conflict(
      ERROR_CODES.AI_UNAVAILABLE,
      'AI service is not configured (GEMINI_API_KEY missing).'
    );
  }
  return new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

function isRetryableStatus(err) {
  const status = Number(err?.status ?? err?.statusCode ?? err?.code ?? 0);
  return status === 429 || status === 503;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function uploadToFileSearch(
  { filePath, displayName, mimeType, storeName = null },
  { env = getEnv(), client = null } = {}
) {
  const ai = createClient({ env, client });
  const targetStore = storeName || env.GEMINI_FILE_SEARCH_STORE;
  if (!targetStore) {
    throw Errors.conflict(
      ERROR_CODES.AI_UNAVAILABLE,
      'GEMINI_FILE_SEARCH_STORE is not configured.'
    );
  }

  const operation = await ai.fileSearchStores.uploadToFileSearchStore({
    file: filePath,
    fileSearchStoreName: targetStore,
    config: { displayName, mimeType },
  });

  return {
    storeName: targetStore,
    operationName: operation?.name ?? null,
    done: Boolean(operation?.done),
    documentName:
      operation?.response?.documentName ||
      operation?.metadata?.documentName ||
      operation?.name ||
      null,
  };
}

export async function pollFileSearchOperation(
  operationName,
  { env = getEnv(), client = null } = {}
) {
  const ai = createClient({ env, client });
  const op = await ai.operations.get({ operation: { name: operationName } });
  return {
    done: Boolean(op?.done),
    error: op?.error?.message ?? null,
    documentName: op?.response?.documentName || op?.metadata?.documentName || null,
  };
}

export async function deleteFromFileSearch(
  geminiDocumentName,
  { env = getEnv(), client = null } = {}
) {
  if (!geminiDocumentName) return { deleted: false };
  const ai = createClient({ env, client });
  await ai.fileSearchStores.documents.delete({
    name: geminiDocumentName,
    config: { force: true },
  });
  return { deleted: true };
}

/**
 * Generates an informational answer grounded strictly in Gemini File Search documents
 * via the Interactions API (FR-126 to FR-131, BR-073, BR-074).
 * Retries HTTP 429/503 with exponential backoff.
 */
export async function generateGroundedAnswer(
  { questionText, maxRetries = 2, baseDelayMs = 250 },
  { env = getEnv(), client = null } = {}
) {
  const ai = createClient({ env, client });
  const storeName = env.GEMINI_FILE_SEARCH_STORE;
  if (!storeName) {
    throw Errors.conflict(ERROR_CODES.AI_UNAVAILABLE, 'Knowledge store is not configured.');
  }

  const systemInstruction =
    'You are the Addis Ababa University Clearance Assistant. Answer in plain English ONLY from the approved AAU clearance documents in File Search. You are informational only: never approve, return, or decide eligibility. If the approved documents do not support an answer, clearly state that no approved source supports the answer and refer the student to the responsible AAU office.';

  let attempt = 0;
  let lastErr = null;
  while (attempt <= maxRetries) {
    try {
      const response = await ai.interactions.create({
        model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        system_instruction: systemInstruction,
        input: String(questionText).trim(),
        tools: [
          {
            type: 'file_search',
            file_search_store_names: [storeName],
          },
        ],
      });

      const outputs = Array.isArray(response?.outputs) ? response.outputs : [];
      const textParts = outputs
        .filter((o) => o?.type === 'text' && o?.text)
        .map((o) => o.text);
      const answerText = textParts.join('\n').trim() || response?.text || '';

      const rawCitations =
        response?.citations ||
        outputs.flatMap((o) => o?.citations || o?.grounding_metadata?.grounding_chunks || []);
      const citations = (rawCitations || [])
        .map((c) => ({
          title: c.title || c.retrieved_context?.title || c.document_name || 'AAU Clearance Guide',
          sourceReference: c.uri || c.retrieved_context?.uri || c.document_name || null,
        }))
        .filter((c) => Boolean(c.title));

      return {
        model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        answerText,
        citations,
        inputTokens: response?.usage?.input_tokens ?? null,
        outputTokens: response?.usage?.output_tokens ?? null,
        totalTokens: response?.usage?.total_tokens ?? null,
      };
    } catch (err) {
      lastErr = err;
      if (!isRetryableStatus(err) || attempt >= maxRetries) {
        break;
      }
      await sleep(baseDelayMs * Math.pow(2, attempt));
      attempt += 1;
    }
  }

  const providerStatus = Number(lastErr?.status ?? lastErr?.statusCode ?? 503);
  const error = new Error('The AI Clearance Assistant is temporarily unavailable. Please check the Help page or contact your college office.');
  error.status = 503;
  error.code = ERROR_CODES.AI_UNAVAILABLE;
  error.providerStatus = providerStatus;
  throw error;
}
