import { parse, parseOperand } from './parser.js';

const ARITY = {
  mov: 2, add: 2, sub: 2, imul: 2, and: 2, or: 2, xor: 2,
  shl: 2, shr: 2, sal: 2, sar: 2, cmp: 2, test: 2, lea: 2,
  idiv: 1, inc: 1, dec: 1, push: 1, pop: 1, not: 1, neg: 1,
  jmp: 1, je: 1, jz: 1, jne: 1, jnz: 1,
  jl: 1, jg: 1, jle: 1, jge: 1, js: 1, jns: 1,
  call: 1,
  syscall: 0, nop: 0, ret: 0, hlt: 0
};

export class Executor {
  constructor(cpu) {
    this.cpu = cpu;
    this.program = [];
    this.labels = {};
    this.maxSteps = 10000;
    this.steps = 0;
    this.callDepth = 0;
  }

  load(code) {
    const { instructions, labels } = parse(code);
    this.program = instructions;
    this.labels = labels;
    this.steps = 0;
    this.callDepth = 0;
    this.cpu.reset();
    this.cpu.halted = false;
  }

  memSizeFromOperand(operand) {
    const raw = String(operand).trim().toLowerCase();
    if (raw.startsWith('byte')) return 1;
    if (raw.startsWith('word')) return 2;
    if (raw.startsWith('dword')) return 4;
    if (raw.startsWith('qword')) return 8;
    // If writing to/from 8-bit register via memory without hint, still use expression default
    return 8;
  }

  getVal(operand) {
    const op = parseOperand(operand);
    if (op.type === 'immediate') return op.value;
    if (op.type === 'register') return this.cpu.getRegister(op.value);
    if (op.type === 'memory') return this.cpu.readMemory(op.expr, this.memSizeFromOperand(operand));
    throw new Error(`Unknown operand: ${operand}`);
  }

  setVal(operand, value) {
    const op = parseOperand(operand);
    if (op.type === 'register') {
      this.cpu.setRegister(op.value, value);
    } else if (op.type === 'memory') {
      this.cpu.writeMemory(op.expr, value, this.memSizeFromOperand(operand));
    } else {
      throw new Error(`Cannot write to: ${operand}`);
    }
  }

  requireArgs(inst, count) {
    if (!inst.args || inst.args.length < count) {
      throw new Error(`${inst.op} expects ${count} operand(s)`);
    }
  }

  jumpTo(label) {
    if (this.labels[label] === undefined) {
      throw new Error(`Unknown label: ${label}`);
    }
    this.cpu.registers.rip = BigInt(this.labels[label]);
  }

  currentInstruction() {
    const rip = Number(this.cpu.registers.rip);
    if (rip < 0 || rip >= this.program.length) return null;
    return this.program[rip];
  }

  step() {
    if (this.cpu.halted) return false;
    if (this.program.length === 0) {
      throw new Error('No instructions to execute. Write some assembly first.');
    }
    if (this.steps >= this.maxSteps) {
      throw new Error('Execution limit reached (infinite loop?)');
    }

    const rip = Number(this.cpu.registers.rip);
    if (rip < 0 || rip >= this.program.length) return false;

    const inst = this.program[rip];
    this.steps++;
    this.cpu.registers.rip++;

    try {
      this.executeInstruction(inst);
    } catch (e) {
      this.cpu.stdout += `\n[Error at line ${inst.line}]: ${e.message}`;
      this.cpu.halted = true;
      this.cpu.notifyChange();
      return false;
    }

    if (this.cpu.halted) return false;
    return Number(this.cpu.registers.rip) < this.program.length;
  }

  run() {
    while (this.step()) { /* continue */ }
  }

  executeInstruction(inst) {
    const { op, args } = inst;
    const expected = ARITY[op];

    if (expected === undefined) {
      throw new Error(`Unsupported instruction: ${op}`);
    }
    this.requireArgs(inst, expected);

    switch (op) {
      case 'mov':
        this.setVal(args[0], this.getVal(args[1]));
        break;
      case 'lea': {
        const dest = parseOperand(args[0]);
        const src = parseOperand(args[1]);
        if (dest.type !== 'register') throw new Error('lea destination must be a register');
        if (src.type !== 'memory') throw new Error('lea source must be a memory operand like [rax+8]');
        this.cpu.setRegister(dest.value, this.cpu.resolveAddress(src.expr));
        break;
      }
      case 'add': {
        const res = this.getVal(args[0]) + this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'sub': {
        const res = this.getVal(args[0]) - this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'imul': {
        const res = this.getVal(args[0]) * this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'idiv': {
        const divisor = this.getVal(args[0]);
        if (divisor === 0n) throw new Error('Division by zero');
        const dividend = this.cpu.registers.rax;
        this.cpu.registers.rax = dividend / divisor;
        this.cpu.registers.rdx = dividend % divisor;
        this.cpu.notifyChange();
        break;
      }
      case 'inc': {
        const res = this.getVal(args[0]) + 1n;
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'dec': {
        const res = this.getVal(args[0]) - 1n;
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'not':
        this.setVal(args[0], ~this.getVal(args[0]));
        break;
      case 'neg': {
        const res = -this.getVal(args[0]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'and': {
        const res = this.getVal(args[0]) & this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'or': {
        const res = this.getVal(args[0]) | this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'xor': {
        const res = this.getVal(args[0]) ^ this.getVal(args[1]);
        this.setVal(args[0], res);
        this.cpu.updateFlags(res);
        break;
      }
      case 'test': {
        const res = this.getVal(args[0]) & this.getVal(args[1]);
        this.cpu.updateFlags(res);
        break;
      }
      case 'shl':
      case 'sal':
        this.setVal(args[0], this.getVal(args[0]) << (this.getVal(args[1]) & 63n));
        break;
      case 'shr':
        this.setVal(args[0], this.getVal(args[0]) >> (this.getVal(args[1]) & 63n));
        break;
      case 'sar': {
        const val = this.getVal(args[0]);
        const shift = this.getVal(args[1]) & 63n;
        // Arithmetic shift for signed 64-bit
        const signed = BigInt.asIntN(64, val);
        this.setVal(args[0], BigInt.asUintN(64, signed >> shift));
        break;
      }
      case 'push':
        this.cpu.push(this.getVal(args[0]));
        break;
      case 'pop':
        this.setVal(args[0], this.cpu.pop());
        break;
      case 'cmp': {
        const diff = this.getVal(args[0]) - this.getVal(args[1]);
        this.cpu.updateFlags(diff);
        break;
      }
      case 'jmp':
        this.jumpTo(args[0]);
        break;
      case 'je':
      case 'jz':
        if (this.cpu.flags.ZF) this.jumpTo(args[0]);
        break;
      case 'jne':
      case 'jnz':
        if (!this.cpu.flags.ZF) this.jumpTo(args[0]);
        break;
      case 'js':
        if (this.cpu.flags.SF) this.jumpTo(args[0]);
        break;
      case 'jns':
        if (!this.cpu.flags.SF) this.jumpTo(args[0]);
        break;
      case 'jl':
        if (this.cpu.flags.SF) this.jumpTo(args[0]);
        break;
      case 'jg':
        if (!this.cpu.flags.SF && !this.cpu.flags.ZF) this.jumpTo(args[0]);
        break;
      case 'jle':
        if (this.cpu.flags.SF || this.cpu.flags.ZF) this.jumpTo(args[0]);
        break;
      case 'jge':
        if (!this.cpu.flags.SF) this.jumpTo(args[0]);
        break;
      case 'call':
        this.cpu.push(this.cpu.registers.rip);
        this.callDepth++;
        this.jumpTo(args[0]);
        break;
      case 'ret':
        if (this.callDepth <= 0 && this.cpu.stack.length === 0) {
          this.cpu.halted = true;
          break;
        }
        this.cpu.registers.rip = this.cpu.pop();
        this.callDepth = Math.max(0, this.callDepth - 1);
        break;
      case 'syscall':
        this.handleSyscall();
        break;
      case 'hlt':
        this.cpu.halted = true;
        this.cpu.stdout += 'CPU halted.\n';
        break;
      case 'nop':
        break;
      default:
        throw new Error(`Unsupported instruction: ${op}`);
    }
  }

  handleSyscall() {
    const rax = this.cpu.registers.rax;

    if (rax === 1n) {
      // sys_write
      const fd = this.cpu.registers.rdi;
      const rsi = this.cpu.registers.rsi;
      const rdx = Number(this.cpu.registers.rdx);
      if (fd !== 1n && fd !== 2n) {
        throw new Error(`sys_write: unsupported fd ${fd}`);
      }
      if (rdx < 0 || rdx > 4096) throw new Error('sys_write: invalid length');

      let text = '';
      for (let i = 0; i < rdx; i++) {
        const b = Number(this.cpu.readMemory(rsi + BigInt(i), 1));
        text += b === 10 ? '\n' : String.fromCharCode(b);
      }
      this.cpu.stdout += text;
      this.cpu.registers.rax = BigInt(rdx);
      this.cpu.notifyChange();
      return;
    }

    if (rax === 0n) {
      // sys_read from a fake stdin buffer is not interactive; return 0 bytes
      this.cpu.registers.rax = 0n;
      this.cpu.stdout += '[sys_read] no stdin available in playground\n';
      this.cpu.notifyChange();
      return;
    }

    if (rax === 60n || rax === 231n) {
      const code = this.cpu.registers.rdi;
      this.cpu.stdout += `Process exited with code ${code}\n`;
      this.cpu.halted = true;
      this.cpu.registers.rip = BigInt(this.program.length);
      this.cpu.notifyChange();
      return;
    }

    throw new Error(`Unsupported syscall: rax=${rax}`);
  }
}
