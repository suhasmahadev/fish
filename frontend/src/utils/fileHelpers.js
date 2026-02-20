// src/utils/fileHelpers.js
// Utility helpers for file handling in ChatPage

/**
 * Returns true if the file is an Excel or CSV file.
 * These are handled via the backend file processor endpoint.
 */
export function isExcelLike(file) {
    if (!file) return false;
    const name = file.name?.toLowerCase() ?? "";
    const type = file.type?.toLowerCase() ?? "";

    return (
        type.includes("spreadsheet") ||
        type.includes("excel") ||
        type === "text/csv" ||
        name.endsWith(".xlsx") ||
        name.endsWith(".xls") ||
        name.endsWith(".csv")
    );
}

/**
 * Converts a File into a Gemini-compatible inlineData object:
 *   { data: <base64 string>, mimeType: string, displayName: string }
 */
export function fileToInlineData(file) {
    return new Promise((resolve, reject) => {
        if (!file) return reject(new Error("No file provided"));

        const reader = new FileReader();

        reader.onload = (ev) => {
            const result = ev.target?.result;
            if (!result) return reject(new Error("Failed to read file"));

            // result is like "data:image/png;base64,AAAA..."
            const base64 = result.split(",")[1];

            resolve({
                data: base64,
                mimeType: file.type || "application/octet-stream",
                displayName: file.name,
            });
        };

        reader.onerror = () => reject(new Error("FileReader error"));
        reader.readAsDataURL(file);
    });
}
