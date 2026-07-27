import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers, keymap } from '@codemirror/view';
import { defaultKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

export class CodeEditor {
  constructor(container, initialCode, onChange) {
    this.container = container;
    
    // We use JS highlighting as a base, but ideally would write a custom x86 syntax.
    // For MVP, JS highlighting works reasonably well for generic text.
    let state = EditorState.create({
      doc: initialCode,
      extensions: [
        lineNumbers(),
        keymap.of([defaultKeymap, indentWithTab]),
        javascript(), // Placeholder for syntax
        oneDark,
        EditorView.updateListener.of((update) => {
          if (update.docChanged && onChange) {
            onChange(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          "&": { backgroundColor: "var(--bg-code)", color: "var(--text-code)", height: "100%", fontSize: "14px", fontFamily: "'JetBrains Mono', monospace" },
          ".cm-content": { padding: "1rem 0" },
          ".cm-gutters": { backgroundColor: "var(--bg-secondary)", borderRight: "1px solid var(--border)", color: "var(--text-secondary)" }
        })
      ]
    });

    this.view = new EditorView({
      state,
      parent: container
    });
  }

  getCode() {
    return this.view.state.doc.toString();
  }

  setCode(code) {
    this.view.dispatch({
      changes: { from: 0, to: this.view.state.doc.length, insert: code ?? '' }
    });
  }

  destroy() {
    if (this.view) {
      this.view.destroy();
      this.view = null;
    }
  }
}
