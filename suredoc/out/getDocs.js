"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDocs = getDocs;
const cheerio = __importStar(require("cheerio"));
const urlConstructor_1 = require("./urlConstructor");
const child_process_1 = require("child_process");
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../.env') });
const CHAR_LIMIT = 2000;
function isKeyword(dependency) {
    return ['assert', 'pass', 'del', 'return', 'yield', 'raise'].includes(dependency);
}
const getKeywordDocs = (keyword) => {
    try {
        const result = (0, child_process_1.execSync)(`python3 -c "import pydoc; pydoc.help('${keyword}')"`, {
            encoding: 'utf-8',
            timeout: 10000
        });
        // Clean up the output and limit to CHAR_LIMIT
        let text = result.trim();
        if (text.length > CHAR_LIMIT) {
            text = text.substring(0, CHAR_LIMIT) + "...";
        }
        return text;
    }
    catch (e) {
        return `Error fetching keyword documentation for '${keyword}': ${e instanceof Error ? e.message : String(e)}`;
    }
};
const summarizeAndFormatDocs = async (docs) => {
    const anthropic = new sdk_1.default();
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
async function getDocs(modulePath) {
    const packageName = modulePath.split(".")[0];
    // Use pydoc.help() for Python keywords
    if (isKeyword(packageName)) {
        return getKeywordDocs(packageName);
    }
    try {
        const altUrl = (0, urlConstructor_1.constructUrl)(modulePath);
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
    }
    catch (e) {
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
//# sourceMappingURL=getDocs.js.map