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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDocs = getDocs;
const cheerio = __importStar(require("cheerio"));
async function getDocs(modulePath) {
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
                // Remove unwanted elements
                $('script, style, nav, footer, .devsite-navigation').remove();
                // Find the main content
                const content = $('[role="main"]').first() || $('article').first() || $('main').first();
                if (content.length > 0) {
                    const text = content.text();
                    // Remove excessive newlines and trim
                    return text.replace(/\n{3,}/g, "\n\n").trim();
                }
            }
        }
        catch (e) {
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
//# sourceMappingURL=getDocs.js.map