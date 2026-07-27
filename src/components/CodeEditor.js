import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers, keymap, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { oneDark } from '@codemirror/theme-one-dark';

export class CodeEditor {
  constructor(container, initialCode = '', onChange) {
    this.container = container;
    this.onChange = onChange;

    container.style.height = '100%';
    container.style.minHeight = '280px';
    container.style.overflow = 'hidden';

    const state = EditorState.create({
      doc: initialCode,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        history(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        oneDark,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged && typeof this.onChange === 'function') {
            this.onChange(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': {
            height: '100%',
            fontSize: '14px',
            fontFamily: "'JetBrains Mono', monospace",
            backgroundColor: 'var(--bg-code)',
            color: 'var(--text-code)'
          },
          '.cm-scroller': { overflow: 'auto', minHeight: '280px' },
          '.cm-content': { padding: '1rem 0', caretColor: 'var(--accent-green)' },
          '.cm-gutters': {
            backgroundColor: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border)',
            color: 'var(--text-secondary)'
          },
          '.cm-activeLine': { backgroundColor: 'rgba(0, 255, 136, 0.06)' }
        })
      ]
    });

    this.view = new EditorView({ state, parent: container });
  }

  getCode() {
    return this.view ? this.view.state.doc.toString() : '';
  }

  setCode(code) {
    if (!this.view) return;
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
