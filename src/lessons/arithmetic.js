export default {
  id: 'arithmetic',
  title: 'Arithmetic',
  icon: '🧮',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `Assembly uses these instructions for math:
- ADD  : Addition
- SUB  : Subtraction
- IMUL : Signed multiplication
- IDIV : Signed division (result in RAX, remainder in RDX)
- SHL  : Left shift (multiply by 2)
- SHR  : Right shift (divide by 2)`
    },
    {
      title: 'Addition & Subtraction',
      type: 'code-annotated',
      content: `; HOW ADD WORKS:
mov rax, [num1]    ; Load first number into RAX
add rax, [num2]    ; RAX = RAX + num2
; Result is now in RAX

; HOW SUB WORKS:
mov rax, [num1]    ; Load first number into RAX
sub rax, [num2]    ; RAX = RAX - num2
; Result is now in RAX`
    },
    {
      title: 'Multiplication',
      type: 'code-annotated',
      content: `; HOW IMUL WORKS:
mov rax, [num1]    ; Load first number
imul rax, [num2]   ; RAX = RAX * num2
; For larger results, use: imul rbx
; Result in RDX:RAX (128-bit)`
    },
    {
      title: 'Division',
      type: 'code-annotated',
      content: `; HOW IDIV WORKS:
mov rax, [num1]    ; Dividend in RAX
xor rdx, rdx       ; IMPORTANT: Clear RDX first!
idiv qword [num2]  ; RAX = quotient, RDX = remainder
; WARNING: Division by zero causes crash!`
    },
    {
      title: 'Fast Multiplication & Division (Shifts)',
      type: 'code-annotated',
      content: `; HOW SHIFTS WORK (Fast x2 or /2):
shl rax, 1    ; RAX = RAX * 2  (shift left)
shl rax, 3    ; RAX = RAX * 8  (shift left 3)
shr rax, 1    ; RAX = RAX / 2  (shift right)
; Shifts are FASTER than MUL/DIV!`
    },
    {
      title: 'Try It: Arithmetic Simulator',
      type: 'interactive',
      component: 'Calculator'
    }
  ]
};
