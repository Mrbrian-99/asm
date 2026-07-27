export default {
  id: 'bitwise',
  title: 'Bitwise Logic',
  icon: '0️⃣1️⃣',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `Bitwise operations work on individual bits (0s and 1s).
They are the FASTEST instructions the CPU can run.
Used for masking, toggling, and fast math.`
    },
    {
      title: 'AND (Masking / Intersecting)',
      type: 'code-annotated',
      content: `; AND: Returns 1 only if BOTH bits are 1
; Truth Table:
; 0 AND 0 = 0
; 0 AND 1 = 0
; 1 AND 0 = 0
; 1 AND 1 = 1

mov rax, 0b1010
and rax, 0b1100  ; Result = 0b1000

; Example: Check if even
; Even numbers always have 0 in lowest bit
mov rax, [value]
and rax, 1
; If RAX is 0 -> even, If RAX is 1 -> odd`
    },
    {
      title: 'OR (Combining / Setting bits)',
      type: 'code-annotated',
      content: `; OR: Returns 1 if EITHER bit is 1
; Truth Table:
; 0 OR 0 = 0
; 0 OR 1 = 1
; 1 OR 0 = 1
; 1 OR 1 = 1

mov rax, 0b1010
or  rax, 0b0101  ; Result = 0b1111

; Used to set specific flags on without changing others`
    },
    {
      title: 'XOR (Toggling / Differences)',
      type: 'code-annotated',
      content: `; XOR (Exclusive OR): Returns 1 if bits are DIFFERENT
; Truth Table:
; 0 XOR 0 = 0
; 0 XOR 1 = 1
; 1 XOR 0 = 1
; 1 XOR 1 = 0

mov rax, 0b1010
xor rax, 0b1100  ; Result = 0b0110

; Special Property 1: Self-canceling (A XOR A = 0)
xor rax, rax     ; FASTEST way to set a register to 0!

; Special Property 2: Identity (A XOR B XOR B = A)
; This is the basis for simple encryption!`
    },
    {
      title: 'Bit Tricks (Pro-level)',
      type: 'code-annotated',
      content: `; Check if even
and rax, 1           ; Is lowest bit set?

; Clear register
xor rax, rax         ; Sets RAX to 0

; Check if power of 2
; If n & (n-1) == 0, then n is power of 2
mov rbx, rax
dec rbx
and rax, rbx

; Swap two registers without a temporary!
xor rax, rbx
xor rbx, rax
xor rax, rbx

; Find lowest set bit
mov rbx, rax
neg rbx
and rax, rbx

; Turn off lowest set bit
mov rbx, rax
dec rbx
and rax, rbx`
    },
    {
      title: 'Try It: Bitwise Viewer',
      type: 'interactive',
      component: 'BitwiseChallenge'
    }
  ]
};
