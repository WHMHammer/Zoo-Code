import { openAiCodexServiceTierSchema, type ModelInfo } from "../model.js"
import { providerIdentifiers } from "../provider-identifiers.js"
import {
	API_MODEL_ID_FIELD,
	apiModelIdProviderModelShape,
	createModelIdAccessor,
	createProviderDefinition,
} from "./common.js"

/**
 * OpenAI Codex Provider
 *
 * This provider uses OAuth authentication via ChatGPT Plus/Pro subscription
 * instead of direct API keys. Requests are routed to the Codex backend at
 * https://chatgpt.com/backend-api/codex/responses
 *
 * Key differences from openai-native:
 * - Uses OAuth Bearer tokens instead of API keys
 * - Subscription-based pricing (no per-token costs)
 * - Limited model subset available
 * - Custom routing to Codex backend
 */

export type OpenAiCodexModelId = keyof typeof openAiCodexModels

export const openAiCodexDefaultModelId: OpenAiCodexModelId = "gpt-6.1-sol"

const gpt6CodexModelInfo = {
	maxTokens: 128_000,
	// Zoo Code uses the Codex catalog's max_context_window for both models.
	contextWindow: 872_000,
	supportsImages: true,
	supportsPromptCache: true,
	supportsReasoningEffort: ["low", "medium", "high", "xhigh", "max"],
	requiredReasoningEffort: true,
	reasoningEffort: "medium",
	supportsVerbosity: true,
	supportsTemperature: false,
	inputPrice: 0,
} as const satisfies ModelInfo

/**
 * Models available through the Codex OAuth flow.
 * These models are accessible to ChatGPT Plus/Pro subscribers.
 * Costs are 0 as they are covered by the subscription.
 */
export const openAiCodexModels = {
	"gpt-6.3-astra": {
		...gpt6CodexModelInfo,
		cacheWritesPrice: 200 * 0.0332,
		cacheReadsPrice: 10 * 0.0332,
		outputPrice: 1_000 * 0.0332,
	},
	"gpt-6.1-sol": {
		...gpt6CodexModelInfo,
		cacheWritesPrice: 50 * 0.0332,
		cacheReadsPrice: 2.5 * 0.0332,
		outputPrice: 250 * 0.0332,
	},
	"gpt-6-astra": {
		...gpt6CodexModelInfo,
		cacheWritesPrice: 250 * 0.0332,
		cacheReadsPrice: 25 * 0.0332,
		outputPrice: 1_250 * 0.0332,
	},
} as const satisfies Record<string, ModelInfo>

export const OPEN_AI_CODEX_SERVICE_TIER_KEY = "openAiCodexServiceTier"

export const openAiCodexProviderDefinition = createProviderDefinition({
	apiProvider: providerIdentifiers.openaiCodex,
	modelIdKey: API_MODEL_ID_FIELD,
	getModelId: createModelIdAccessor(API_MODEL_ID_FIELD),
	getDefaultModelId: () => openAiCodexDefaultModelId,
	schema: {
		...apiModelIdProviderModelShape,
		// Codex "Fast" mode maps to the Responses API priority service tier.
		[OPEN_AI_CODEX_SERVICE_TIER_KEY]: openAiCodexServiceTierSchema.optional(),
	},
})
