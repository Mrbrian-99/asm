export class CPU {
  constructor() {
    this.reset();
  }

  reset() {
    // General purpose registers
    this.registers = {
      rax: 0n, rbx: 0n, rcx: 0n, rdx: 0n,
      rsi: 0n, rdi: 0n, rbp: 0xFFFF0000n, rsp: 0xFFFF0000n,
      r8: 0n, r9: 0n, r10: 0n, r11: 0n,
      r12: 0n, r13: 0n, r14: 0n, r15: 0n,
      rip: 0n
    };
    
    // Status flags
    this.flags = {
      ZF: false, // Zero Flag
      CF: false, // Carry Flag
      SF: false, // Sign Flag
      OF: false  // Overflow Flag
    };
    
    // Memory and Stack
    this.stack = []; // Stores { value: bigint, size: number }
    this.memory = new Map(); // Simple sparse memory map
    
    // Simulated output
    this.stdout = '';
    
    // Callbacks for UI updates
    this.onChange = null;
  }

  notifyChange() {
    if (this.onChange) this.onChange(this);
  }

  // Register access with size handling
  getRegister(name) {
    name = name.toLowerCase();
    
    // 64-bit
    if (this.registers[name] !== undefined) return this.registers[name];
    
    // 32-bit (e.g. eax -> rax)
    const map32 = { eax: 'rax', ebx: 'rbx', ecx: 'rcx', edx: 'rdx', esi: 'rsi', edi: 'rdi', ebp: 'rbp', esp: 'rsp' };
    if (map32[name]) return this.registers[map32[name]] & 0xFFFFFFFFn;
    
    // 16-bit
    const map16 = { ax: 'rax', bx: 'rbx', cx: 'rcx', dx: 'rdx', si: 'rsi', di: 'rdi', bp: 'rbp', sp: 'rsp' };
    if (map16[name]) return this.registers[map16[name]] & 0xFFFFn;
    
    // 8-bit
    const map8l = { al: 'rax', bl: 'rbx', cl: 'rcx', dl: 'rdx', sil: 'rsi', dil: 'rdi', bpl: 'rbp', spl: 'rsp' };
    if (map8l[name]) return this.registers[map8l[name]] & 0xFFn;
    
    // 8-bit high
    const map8h = { ah: 'rax', bh: 'rbx', ch: 'rcx', dh: 'rdx' };
    if (map8h[name]) return (this.registers[map8h[name]] >> 8n) & 0xFFn;

    return 0n;
  }

  setRegister(name, value) {
    name = name.toLowerCase();
    value = BigInt(value);
    
    // 64-bit
    if (this.registers[name] !== undefined) {
      this.registers[name] = value;
    }
    // 32-bit (Writing to 32-bit zeros out the upper 32 bits in x64)
    else {
      const map32 = { eax: 'rax', ebx: 'rbx', ecx: 'rcx', edx: 'rdx', esi: 'rsi', edi: 'rdi', ebp: 'rbp', esp: 'rsp', r8d: 'r8', r9d: 'r9', r10d: 'r10', r11d: 'r11', r12d: 'r12', r13d: 'r13', r14d: 'r14', r15d: 'r15' };
      if (map32[name]) {
        this.registers[map32[name]] = value & 0xFFFFFFFFn;
      }
      // 16-bit and 8-bit are more complex as they preserve upper bits, keeping MVP simple
    }
    this.notifyChange();
  }

  // Stack operations
  push(value) {
    this.registers.rsp -= 8n;
    this.stack.push(BigInt(value));
    this.notifyChange();
  }

  pop() {
    if (this.stack.length === 0) throw new Error("Stack Underflow");
    const val = this.stack.pop();
    this.registers.rsp += 8n;
    this.notifyChange();
    return val;
  }

  // Memory operations
  writeMemory(address, value) {
    this.memory.set(address.toString(), BigInt(value));
    this.notifyChange();
  }
  
  readMemory(address) {
    return this.memory.get(address.toString()) || 0n;
  }
  
  updateFlags(result) {
    result = BigInt(result);
    this.flags.ZF = (result === 0n);
    this.flags.SF = (result < 0n); // Simplified
    this.notifyChange();
  }
}
