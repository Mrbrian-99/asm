export default {
  id: 'registers',
  title: 'x64 Registers',
  icon: '🔧',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `x64 has 16 general-purpose 64-bit registers.
Each can be accessed in different sizes:`
    },
    {
      title: 'Register Size Table',
      type: 'table',
      headers: ['64-bit', '32-bit', '16-bit', '8-bit (low)'],
      rows: [
        ['RAX', 'EAX', 'AX', 'AL'],
        ['RBX', 'EBX', 'BX', 'BL'],
        ['RCX', 'ECX', 'CX', 'CL'],
        ['RDX', 'EDX', 'DX', 'DL'],
        ['RSI', 'ESI', 'SI', 'SIL'],
        ['RDI', 'EDI', 'DI', 'DIL'],
        ['RBP', 'EBP', 'BP', 'BPL'],
        ['RSP', 'ESP', 'SP', 'SPL'],
        ['R8-R15', 'R8D', 'R8W', 'R8B']
      ]
    },
    {
      title: 'Register Purposes',
      type: 'code-annotated',
      content: `; === REGISTER PURPOSES ===
RAX - Accumulator, return values, syscall number
RBX - Base register, callee-saved
RCX - Counter, 4th argument, loop counter
RDX - Data, 3rd argument, I/O operations
RSI - Source Index, 2nd argument
RDI - Destination Index, 1st argument
RBP - Base Pointer, stack frame reference
RSP - Stack Pointer, always points to stack top
R8  - 5th argument
R9  - 6th argument
R10 - Scratch register
R11 - Scratch register
R12-R15 - Callee-saved (must preserve)

; Special registers:
RIP - Instruction Pointer (current code location)
RFLAGS - Status flags (ZF, CF, SF, OF...)`
    },
    {
      title: 'System V AMD64 Calling Convention',
      type: 'code-annotated',
      content: `; === SYSTEM V AMD64 CALLING CONVENTION ===
; Function arguments (in order):
; 1st: RDI
; 2nd: RSI
; 3rd: RDX
; 4th: RCX
; 5th: R8
; 6th: R9
; 7th+: On the stack

; Return value: RAX (and RDX for 128-bit)

; Caller-saved (may be clobbered):
;   RAX, RCX, RDX, RSI, RDI, R8-R11

; Callee-saved (must be preserved):
;   RBX, RBP, R12-R15

; Example function call:
mov rdi, arg1    ; First argument
mov rsi, arg2    ; Second argument
call myfunction  ; Call it
; Result in RAX`
    },
    {
      title: 'Linux Syscall Convention',
      type: 'code-annotated',
      content: `; === LINUX SYSCALL CONVENTION ===
; System calls use different registers than functions!
; Syscall number: RAX

; Arguments:
; 1st: RDI
; 2nd: RSI
; 3rd: RDX
; 4th: R10  (NOT RCX!)
; 5th: R8
; 6th: R9

; Return value: RAX (negative = error)

; Common syscalls:
; 0  = sys_read(fd, buf, count)
; 1  = sys_write(fd, buf, count)
; 2  = sys_open(filename, flags, mode)
; 3  = sys_close(fd)
; 60 = sys_exit(status)

; Example (print 'Hello'):
mov rax, 1       ; sys_write
mov rdi, 1       ; stdout
mov rsi, msg     ; buffer
mov rdx, 5       ; length
syscall`
    },
    {
      title: 'Try It: View Register Values',
      type: 'interactive',
      component: 'RegisterBank'
    }
  ]
};
