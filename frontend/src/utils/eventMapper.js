// src/utils/eventMapper.js
// Maps ADK session events array → ChatPage message objects

/**
 * Converts a session's events array (from getSession) into
 * the message format expected by ChatPage:
 *   { role: "user" | "model", text: string, attachments: [] }
 *
 * ADK events have the shape:
 *   { author: "user" | "model" | <agent_name>, content: { role, parts: [{text}] } }
 */
export function mapEventsToMessages(events) {
    if (!Array.isArray(events)) return [];

    const messages = [];

    for (const event of events) {
        // Skip internal / tool events that have no content
        if (!event || !event.content) continue;

        const { role, parts } = event.content;
        if (!parts || !Array.isArray(parts)) continue;

        // Determine display role: anything that is not "user" becomes "model"
        const displayRole =
            role === "user" || event.author === "user" ? "user" : "model";

        // Concatenate all text parts
        const textParts = parts
            .filter((p) => p && typeof p.text === "string")
            .map((p) => p.text);

        // Collect inline data attachments (images / files)
        const attachments = parts
            .filter((p) => p && p.inlineData)
            .map((p) => ({ mimeType: p.inlineData.mimeType, displayName: "Attachment" }));

        const text = textParts.join(" ").trim();

        // Only push if there is actual content
        if (text || attachments.length > 0) {
            messages.push({ role: displayRole, text, attachments });
        }
    }

    return messages;
}
