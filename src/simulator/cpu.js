export class CPU {
  constructor() {
    this.onChange = null;
    this.reset();
  }

  reset() {
    const keepOnChange = this.onChange;
    this.registers = {
      rax: 0n, rbx: 0n, rcx: 0n, rdx: 0n,
      rsi: 0n, rdi: 0n, rbp: 0xFFFF0000n, rsp: 0xFFFF0000n,
      r8: 0n, r9: 0n, r10: 0n, r11: 0n,
      r12: 0n, r13: 0n, r14: 0n, r15: 0n,
      rip: 0n
    };

    this.flags = { ZF: false, CF: false, SF: false, OF: false };
    this.stack = [];
    this.memory = new Map(); // key: address string -> byte (0-255) as bigint
    this.stdout = '';
    this.halted = false;
    this.onChange = keepOnChange;
  }

  notifyChange() {
    if (typeof this.onChange === 'function') this.onChange(this);
  }

  getRegister(name) {
    name = name.toLowerCase();
    if (this.registers[name] !== undefined) return this.registers[name];

    const map32 = {
      eax: 'rax', ebx: 'rbx', ecx: 'rcx', edx: 'rdx',
      esi: 'rsi', edi: 'rdi', ebp: 'rbp', esp: 'rsp',
      r8d: 'r8', r9d: 'r9', r10d: 'r10', r11d: 'r11',
      r12d: 'r12', r13d: 'r13', r14d: 'r14', r15d: 'r15'
    };
    if (map32[name]) return this.registers[map32[name]] & 0xFFFFFFFFn;

    const map16 = {
      ax: 'rax', bx: 'rbx', cx: 'rcx', dx: 'rdx',
      si: 'rsi', di: 'rdi', bp: 'rbp', sp: 'rsp',
      r8w: 'r8', r9w: 'r9', r10w: 'r10', r11w: 'r11',
      r12w: 'r12', r13w: 'r13', r14w: 'r14', r15w: 'r15'
    };
    if (map16[name]) return this.registers[map16[name]] & 0xFFFFn;

    const map8l = {
      al: 'rax', bl: 'rbx', cl: 'rcx', dl: 'rdx',
      sil: 'rsi', dil: 'rdi', bpl: 'rbp', spl: 'rsp',
      r8b: 'r8', r9b: 'r9', r10b: 'r10', r11b: 'r11',
      r12b: 'r12', r13b: 'r13', r14b: 'r14', r15b: 'r15'
    };
    if (map8l[name]) return this.registers[map8l[name]] & 0xFFn;

    const map8h = { ah: 'rax', bh: 'rbx', ch: 'rcx', dh: 'rdx' };
    if (map8h[name]) return (this.registers[map8h[name]] >> 8n) & 0xFFn;

    throw new Error(`Unknown register: ${name}`);
  }

  setRegister(name, value) {
    name = name.toLowerCase();
    value = BigInt(value);

    if (this.registers[name] !== undefined) {
      this.registers[name] = value & 0xFFFFFFFFFFFFFFFFn;
      this.notifyChange();
      return;
    }

    const map32 = {
      eax: 'rax', ebx: 'rbx', ecx: 'rcx', edx: 'rdx',
      esi: 'rsi', edi: 'rdi', ebp: 'rbp', esp: 'rsp',
      r8d: 'r8', r9d: 'r9', r10d: 'r10', r11d: 'r11',
      r12d: 'r12', r13d: 'r13', r14d: 'r14', r15d: 'r15'
    };
    if (map32[name]) {
      this.registers[map32[name]] = value & 0xFFFFFFFFn;
      this.notifyChange();
      return;
    }

    const map16 = {
      ax: 'rax', bx: 'rbx', cx: 'rcx', dx: 'rdx',
      si: 'rsi', di: 'rdi', bp: 'rbp', sp: 'rsp'
    };
    if (map16[name]) {
      const full = map16[name];
      this.registers[full] = (this.registers[full] & ~0xFFFFn) | (value & 0xFFFFn);
      this.notifyChange();
      return;
    }

    const map8l = {
      al: 'rax', bl: 'rbx', cl: 'rcx', dl: 'rdx',
      sil: 'rsi', dil: 'rdi', bpl: 'rbp', spl: 'rsp'
    };
    if (map8l[name]) {
      const full = map8l[name];
      this.registers[full] = (this.registers[full] & ~0xFFn) | (value & 0xFFn);
      this.notifyChange();
      return;
    }

    const map8h = { ah: 'rax', bh: 'rbx', ch: 'rcx', dh: 'rdx' };
    if (map8h[name]) {
      const full = map8h[name];
      this.registers[full] = (this.registers[full] & ~0xFF00n) | ((value & 0xFFn) << 8n);
      this.notifyChange();
      return;
    }

    throw new Error(`Cannot write register: ${name}`);
  }

  resolveAddress(expr) {
    const cleaned = String(expr).replace(/\s+/g, '');
    if (!cleaned) throw new Error('Empty memory address');

    // Pure number / hex
    if (/^-?(0x[0-9a-fA-F]+|\d+)$/i.test(cleaned)) {
      return BigInt(cleaned);
    }

    // reg, reg+imm, reg-imm
    const m = cleaned.match(/^([a-z0-9]+)([+-](?:0x[0-9a-fA-F]+|\d+))?$/i);
    if (!m) throw new Error(`Unsupported address expression: [${expr}]`);

    let addr = this.getRegister(m[1]);
    if (m[2]) {
      const off = BigInt(m[2].replace('+', ''));
      addr += off;
    }
    return addr;
  }

  writeMemory(addressExpr, value, size = 8) {
    let addr;
    if (typeof addressExpr === 'bigint' || typeof addressExpr === 'number') {
      addr = BigInt(addressExpr);
    } else {
      addr = this.resolveAddress(addressExpr);
    }

    let v = BigInt(value);
    const bytes = Number(size);
    for (let i = 0; i < bytes; i++) {
      this.memory.set((addr + BigInt(i)).toString(), (v >> BigInt(i * 8)) & 0xFFn);
    }
    this.notifyChange();
  }

  readMemory(addressExpr, size = 8) {
    let addr;
    if (typeof addressExpr === 'bigint' || typeof addressExpr === 'number') {
      addr = BigInt(addressExpr);
    } else {
      addr = this.resolveAddress(addressExpr);
    }

    let result = 0n;
    const bytes = Number(size);
    for (let i = 0; i < bytes; i++) {
      const b = this.memory.get((addr + BigInt(i)).toString()) || 0n;
      result |= (b & 0xFFn) << BigInt(i * 8);
    }
    return result;
  }

  push(value) {
    this.registers.rsp = (this.registers.rsp - 8n) & 0xFFFFFFFFFFFFFFFFn;
    this.writeMemory(this.registers.rsp, value, 8);
    this.stack.push(BigInt(value));
    this.notifyChange();
  }

  pop() {
    if (this.stack.length === 0) throw new Error('Stack Underflow');
    const val = this.readMemory(this.registers.rsp, 8);
    this.stack.pop();
    this.registers.rsp = (this.registers.rsp + 8n) & 0xFFFFFFFFFFFFFFFFn;
    this.notifyChange();
    return val;
  }

  updateFlags(result) {
    // Treat as signed 64-bit for SF
    const masked = BigInt(result) & 0xFFFFFFFFFFFFFFFFn;
    this.flags.ZF = masked === 0n;
    this.flags.SF = ((masked >> 63n) & 1n) === 1n;
    this.notifyChange();
  }
}
