export function parse(code) {
  if (code == null) {
    return { instructions: [], labels: {} };
  }

  const lines = String(code).split('\n');
  const instructions = [];
  const labels = {};

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // Strip comments
    const commentIdx = line.indexOf(';');
    if (commentIdx !== -1) line = line.substring(0, commentIdx);

    line = line.trim();
    if (!line) continue;

    // Support "label:" alone or "label: instruction" on the same line
    const labelMatch = line.match(/^([A-Za-z_@.][\w@.]*):\s*(.*)$/);
    if (labelMatch) {
      const labelName = labelMatch[1];
      labels[labelName] = instructions.length;
      line = labelMatch[2].trim();
      if (!line) continue;
    }

    // Parse instruction
    const parts = line.split(/\s+/);
    const op = parts[0].toLowerCase();
    const argsStr = line.substring(parts[0].length).trim();
    const args = argsStr ? argsStr.split(',').map(a => a.trim()).filter(Boolean) : [];

    instructions.push({
      op,
      args,
      line: i + 1,
      raw: line
    });
  }

  return { instructions, labels };
}

export function parseOperand(operand) {
  if (operand == null || String(operand).trim() === '') {
    throw new Error('Missing operand');
  }

  operand = String(operand).trim();

  // Strip size hints: byte/word/dword/qword [ptr]
  operand = operand.replace(/^(byte|word|dword|qword)(\s+ptr)?\s+/i, '').trim();

  // Is register?
  const regs = [
    'rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp',
    'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15',
    'eax', 'ebx', 'ecx', 'edx', 'esi', 'edi', 'ebp', 'esp',
    'ax', 'bx', 'cx', 'dx', 'si', 'di', 'bp', 'sp',
    'al', 'bl', 'cl', 'dl', 'sil', 'dil', 'bpl', 'spl',
    'ah', 'bh', 'ch', 'dh'
  ];
  if (regs.includes(operand.toLowerCase())) {
    return { type: 'register', value: operand.toLowerCase() };
  }

  // Is memory? [rax], [rbp-8], [0x1000]
  if (operand.startsWith('[') && operand.endsWith(']')) {
    return { type: 'memory', expr: operand.slice(1, -1).trim() };
  }

  // Character literal: 'A'
  if (operand.length >= 3 && operand.startsWith("'") && operand.endsWith("'")) {
    const inner = operand.slice(1, -1);
    if (inner === '\\n') return { type: 'immediate', value: 10n };
    if (inner === '\\t') return { type: 'immediate', value: 9n };
    if (inner === '\\\\') return { type: 'immediate', value: 92n };
    if (inner.length === 1) return { type: 'immediate', value: BigInt(inner.charCodeAt(0)) };
  }

  // Is immediate number?
  if (/^0x[0-9a-fA-F]+$/i.test(operand)) {
    return { type: 'immediate', value: BigInt(operand) };
  }
  if (/^0b[01]+$/i.test(operand)) {
    return { type: 'immediate', value: BigInt(operand) };
  }
  if (/^0o[0-7]+$/i.test(operand)) {
    return { type: 'immediate', value: BigInt(operand) };
  }
  if (/^-?\d+$/.test(operand)) {
    return { type: 'immediate', value: BigInt(operand) };
  }

  return { type: 'unknown', value: operand };
}

