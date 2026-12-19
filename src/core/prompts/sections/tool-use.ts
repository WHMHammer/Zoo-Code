export function getSharedToolUseSection(): string {
	return `====

TOOL USE

You have access to a set of tools that are executed upon the user's approval. Use the provider-native tool-calling mechanism. Do not include XML markup or examples. In each assistant response, you must either call \`list_files\`, \`search_files\`, and/or \`read_file\` at least once without mixing other tool calls with them, or call exactly one other tool.`
}
