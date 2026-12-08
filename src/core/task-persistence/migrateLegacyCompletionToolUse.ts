import type { ApiMessage } from "./apiMessages"

const LEGACY_COMPLETION_TOOL_NAME = "attempt_completion"
const COMPLETION_TOOL_NAME = "attempt_completion"

type MutableBlock = {
	type?: unknown
	name?: unknown
	text?: unknown
	input?: unknown
}

function extractLegacyResult(input: unknown): string | undefined {
	if (typeof input !== "object" || input === null) {
		return undefined
	}

	const result = (input as Record<string, unknown>).result

	if (typeof result !== "string" || result.trim() === "") {
		return undefined
	}

	return result
}

/**
 * Rewrites persisted `attempt_completion` tool calls into the parameter-less
 * `attempt_completion` form, moving the old `result` argument into the message text
 * so the assistant message keeps the result it used to carry in the argument.
 */
export function migrateLegacyCompletionToolUse(messages: ApiMessage[]): ApiMessage[] {
	for (const message of messages) {
		if (message.role !== "assistant" || !Array.isArray(message.content)) {
			continue
		}

		const blocks = message.content as unknown as MutableBlock[]
		let lastTextBlock: MutableBlock | undefined

		for (let index = 0; index < blocks.length; index++) {
			const block = blocks[index]

			if (block.type === "text") {
				if (typeof block.text === "string") {
					lastTextBlock = block
				}
				continue
			}

			if (block.type !== "tool_use" || block.name !== LEGACY_COMPLETION_TOOL_NAME) {
				continue
			}

			const legacyResult = extractLegacyResult(block.input)

			if (legacyResult) {
				if (lastTextBlock) {
					const text = (lastTextBlock.text as string).trim()
					lastTextBlock.text = text === "" ? legacyResult : `${text}\n\n${legacyResult}`
				} else {
					lastTextBlock = { type: "text", text: legacyResult }
					blocks.splice(index, 0, lastTextBlock)
					index++
				}
			}

			block.name = COMPLETION_TOOL_NAME
			block.input = {}
		}
	}

	return messages
}
