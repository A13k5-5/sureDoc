import * as cheerio from 'cheerio';
import { constructUrl } from './urlConstructor';
import { execSync } from 'child_process';
import Anthropic from "@anthropic-ai/sdk";
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const CHAR_LIMIT = 2000;

function isKeyword(dependency: string): boolean {
    return ['assert', 'pass', 'del', 'return', 'yield', 'raise'].includes(dependency);
}

const getKeywordDocs = (keyword: string): string => {
    try {
        const result = execSync(`python3 -c "import pydoc; pydoc.help('${keyword}')"`, {
            encoding: 'utf-8',
            timeout: 10000
        });

        // Clean up the output and limit to CHAR_LIMIT
        let text = result.trim();
        if (text.length > CHAR_LIMIT) {
            text = text.substring(0, CHAR_LIMIT) + "...";
        }
        return text;
    } catch (e) {
        return `Error fetching keyword documentation for '${keyword}': ${e instanceof Error ? e.message : String(e)}`;
    }
};

const summarizeAndFormatDocs = async (docs: string): Promise<string> => {

    const anthropic = new Anthropic();
    const msg = await anthropic.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 1000,
        messages: [
            {
                role: "user",
                content: `You are writing a summary of documentation that is going to be viewed by a user in their IDE, so keep your informative, concise and in .md format:
                This is the documentation to summarize: ${docs}`
            }
        ]
    });
    const content = msg.content[0];
    if (content.type === 'text') {
        return content.text;
    }
    return '';
};

export async function getDocs(modulePath: string): Promise<string> {
    const packageName = modulePath.split(".")[0];

    // Use pydoc.help() for Python keywords
    if (isKeyword(packageName)) {
        return getKeywordDocs(packageName);
    }

    try {
        const altUrl: string = constructUrl(modulePath);

        // timeout of 10 seconds
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(altUrl, {
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
            const html = await response.text();
            const $ = cheerio.load(html);

            // Remove unwanted elements
            $('script, style, nav, footer, button, [role="navigation"], [role="banner"], .devsite-navigation, .devsite-banner, header').remove();
            // Find the main content
            const content = $('[role="main"]').first() || $('article').first() || $('main').first();

            if (content.length > 0) {
                let text = content.text();
                // Remove excessive newlines and trim
                text = text.replace(/\s{3,}/g, "\n\n").trim();
                // Limit to CHAR_LIMIT characters
                if (text.length > CHAR_LIMIT) {
                    text = text.substring(0, CHAR_LIMIT) + "...";
                }
                return await summarizeAndFormatDocs(text);
            }
        }
    } catch (e) {
        return `Error fetching documentation: ${e instanceof Error ? e.message : String(e)}`;
    }

    return `Documentation not found for: ${modulePath}`;
}

// Run as a standalone script
if (require.main === module) {
    (async () => {
        // const modulePath = process.argv[2] || "mediapipe.tasks.vision.GestureRecognizer";
        // const docs = getDocs(modulePath);
        // console.log(docs);
        console.log(await summarizeAndFormatDocs("Mediapipe is cool"));
    })();
}
