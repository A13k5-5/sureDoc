import * as cheerio from 'cheerio';

export async function getDocs(modulePath: string): Promise<string> {
    const parts = modulePath.split(".");

    if (parts[0] === "mediapipe") {
        try {
            const baseUrl = "https://developers.google.com/mediapipe/api/solutions/python/mp";
            const altUrl = `${baseUrl}/${parts.slice(1).join("/")}`;

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);

            const response = await fetch(altUrl, {
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                const html = await response.text();
                const $ = cheerio.load(html);

                const content = $('article').first().length > 0
                    ? $('article').first()
                    : $('main').first();

                if (content.length > 0) {
                    const text = content.text();
                    // Remove excessive newlines (3 or more) and replace with double newline
                    return text.replace(/\n{3,}/g, "\n\n").trim();
                }
            }
        } catch (e) {
            return `Error fetching documentation: ${e instanceof Error ? e.message : String(e)}`;
        }
    }

    return `Documentation not found for: ${modulePath}`;
}

// Run as a standalone script
if (require.main === module) {
    const modulePath = process.argv[2] || "mediapipe.tasks.vision.GestureRecognizer";
    const docs = getDocs(modulePath);
    console.log(docs);
}
