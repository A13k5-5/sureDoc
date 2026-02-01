import * as vscode from 'vscode';
import { getDocs } from './getDocs';
import { constructUrl } from './urlConstructor';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export async function activate(context: vscode.ExtensionContext) {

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
			const relativePos = document.offsetAt(position) - document.offsetAt(rangeWholeBit!.start);
			const nextDot = wholeBit.indexOf('.', relativePos);
			const modulePath = wholeBit.substring(0, nextDot === -1 ? wholeBit.length : nextDot);

			const docs = await getDocs(modulePath);
			const url = constructUrl(modulePath);

			const markdown = new vscode.MarkdownString(`[View full documentation of ${hoveredWord}](${url}) \n\n`);
			markdown.appendMarkdown(docs);
			markdown.isTrusted = true;

			return new vscode.Hover(markdown);

		}
	});

}

// This method is called when your extension is deactivated
export function deactivate() { }
