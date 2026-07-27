import { parse, parseOperand } from './parser.js';

const ARITY = {
  mov: 2, add: 2, sub: 2, imul: 2, and: 2, or: 2, xor: 2,
  shl: 2, shr: 2, cmp: 2,
  idiv: 1, inc: 1, dec: 1, push: 1, pop: 1,
  jmp: 1, je: 1, jz: 1, jne: 1, jnz: 1,
  syscall: 0, nop: 0, ret: 0
};

export class Executor {
  constructor(cpu) {
    this.cpu = cpu;
    this.program = [];
    this.labels = {};
    this.maxSteps = 10000;
    this.steps = 0;
  }

  load(code) {
    const { instructions, labels } = parse(code);
    this.program = instructions;
    this.labels = labels;
    this.steps = 0;
    this.cpu.reset();
  }

  getVal(operand) {
    const op = parseOperand(operand);
    if (op.type === 'immediate') return op.value;
    if (op.type === 'register') return this.cpu.getRegister(op.value);
    if (op.type === 'memory') return this.cpu.readMemory(op.expr);
    throw new Error(`Unknown operand: ${operand}`);
  }

  setVal(operand, value) {
    const op = parseOperand(operand);
    if (op.type === 'register') {
      this.cpu.setRegister(op.value, value);
    } else if (op.type === 'memory') {
      this.cpu.writeMemory(op.expr, value);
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

  step() {
    if (this.program.length === 0) {
      throw new Error('No instructions to execute. Write some assembly first.');
    }
    if (this.steps >= this.maxSteps) {
      throw new Error('Execution limit reached (infinite loop?)');
    }

    const rip = Number(this.cpu.registers.rip);
    if (rip < 0 || rip >= this.program.length) return false; // Done

    const inst = this.program[rip];
    this.steps++;
    this.cpu.registers.rip++; // Advance RIP

    try {
      this.executeInstruction(inst);
    } catch (e) {
      this.cpu.stdout += `\n[Error at line ${inst.line}]: ${e.message}`;
      this.cpu.notifyChange();
      return false;
    }

    return true; // Still running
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
      case 'imul':
        this.setVal(args[0], this.getVal(args[0]) * this.getVal(args[1]));
        break;
      case 'idiv': {
        const divisor = this.getVal(args[0]);
        if (divisor === 0n) throw new Error('Division by zero');
        const dividend = this.cpu.registers.rax;
        this.cpu.registers.rax = dividend / divisor;
        this.cpu.registers.rdx = dividend % divisor;
        this.cpu.notifyChange();
        break;
      }
      case 'inc':
        this.setVal(args[0], this.getVal(args[0]) + 1n);
        break;
      case 'dec':
        this.setVal(args[0], this.getVal(args[0]) - 1n);
        break;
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
      case 'shl':
        this.setVal(args[0], this.getVal(args[0]) << this.getVal(args[1]));
        break;
      case 'shr':
        this.setVal(args[0], this.getVal(args[0]) >> this.getVal(args[1]));
        break;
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
      case 'syscall':
        this.handleSyscall();
        break;
      case 'nop':
      case 'ret':
        break;
      default:
        throw new Error(`Unsupported instruction: ${op}`);
    }
  }

  handleSyscall() {
    const rax = this.cpu.registers.rax;
    // 1 = sys_write
    if (rax === 1n) {
      const fd = this.cpu.registers.rdi;
      if (fd === 1n) {
        const rsi = this.cpu.registers.rsi;
        const rdx = this.cpu.registers.rdx;
        this.cpu.stdout += `sys_write(stdout, ${rsi}, len=${rdx})\n`;
        this.cpu.notifyChange();
      } else {
        this.cpu.stdout += `sys_write(fd=${fd}) not simulated\n`;
        this.cpu.notifyChange();
      }
    } else if (rax === 60n || rax === 231n) {
      // sys_exit / sys_exit_group — stop by jumping past program end
      this.cpu.registers.rip = BigInt(this.program.length);
      this.cpu.stdout += `sys_exit(${this.cpu.registers.rdi})\n`;
      this.cpu.notifyChange();
    } else {
      this.cpu.stdout += `syscall rax=${rax} not simulated\n`;
      this.cpu.notifyChange();
    }
  }
}
