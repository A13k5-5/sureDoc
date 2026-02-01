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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const getDocs_1 = require("./getDocs");
const urlConstructor_1 = require("./urlConstructor");
// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
async function activate(context) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log('Congratulations, your extension "suredoc" is now active!');
    // The command has been defined in the package.json file
    // Now provide the implementation of the command with registerCommand
    // The commandId parameter must match the command field in package.json
    const disposable = vscode.commands.registerCommand('suredoc.helloWorld', () => {
        // The code you place here will be executed every time your command is executed
        // Display a message box to the user
        vscode.window.showInformationMessage('Hello World from suredoc!');
    });
    context.subscriptions.push(disposable);
    vscode.languages.registerHoverProvider('python', {
        async provideHover(document, position, token) {
            const hoveredWordRange = document.getWordRangeAtPosition(position);
            const hoveredWord = document.getText(hoveredWordRange);
            // range of the whole bit, i.e. 'mediapipe.tasks.vision'
            const rangeWholeBit = document.getWordRangeAtPosition(position, /[\w.]+/);
            const wholeBit = document.getText(rangeWholeBit);
            // get the part before the hovered over bit as well
            const relativePos = document.offsetAt(position) - document.offsetAt(rangeWholeBit.start);
            const nextDot = wholeBit.indexOf('.', relativePos);
            const modulePath = wholeBit.substring(0, nextDot === -1 ? wholeBit.length : nextDot);
            const docs = await (0, getDocs_1.getDocs)(modulePath);
            const url = (0, urlConstructor_1.constructUrl)(modulePath);
            const markdown = new vscode.MarkdownString(`[View full documentation of ${hoveredWord}](${url}) \n\n`);
            markdown.appendMarkdown(docs);
            markdown.isTrusted = true;
            return new vscode.Hover(markdown);
        }
    });
}
// This method is called when your extension is deactivated
function deactivate() { }
//# sourceMappingURL=extension.js.map