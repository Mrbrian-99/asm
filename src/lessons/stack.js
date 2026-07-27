export default {
  id: 'stack',
  title: 'The Stack',
  icon: '📚',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `The STACK is memory for temporary storage.
It grows DOWNWARD (from high to low addresses).

Key registers:
- RSP : Stack Pointer (top of stack)
- RBP : Base Pointer (frame reference)

Key instructions:
- PUSH : Put value on stack (RSP -= 8)
- POP  : Take value from stack (RSP += 8)
- CALL : Push return address, jump to function
- RET  : Pop return address, jump back`
    },
    {
      title: 'PUSH / POP Demonstration',
      type: 'code-annotated',
      content: `; Before: RSP = 0xFFFF0000
push 0x41      ; Push 'A' onto stack
; Effect: RSP decreases by 8 (0xFFFEFFF8)
; Value stored at [RSP]

pop rax        ; Pop value into RAX
; Effect: Value loaded from [RSP] into RAX
; RSP increases by 8 (back to 0xFFFF0000)`
    },
    {
      title: 'Function Call Stack',
      type: 'code-annotated',
      content: `; === FUNCTION CALL STACK ===
; When you CALL a function:
; 1. Return address pushed to stack
; 2. Jump to function
; 3. Function sets up its stack frame
; 4. RET pops address and jumps back

; Typical function prologue:
push rbp         ; Save old base pointer
mov rbp, rsp     ; Set new base pointer
sub rsp, 32      ; Allocate local variables

; Typical function epilogue:
mov rsp, rbp     ; Restore stack pointer
pop rbp          ; Restore old base pointer
ret              ; Return to caller`
    },
    {
      title: 'Stack Frame Layout',
      type: 'code-annotated',
      content: `; === STACK FRAME LAYOUT ===
; High addresses
; |-------------------|
; | Caller's data     |
; |-------------------|
; | Return address    | <- Pushed by CALL
; |-------------------|
; | Saved RBP         | <- push rbp
; |-------------------| <- RBP points here
; | Local var 1       | [rbp-8]
; |-------------------|
; | Local var 2       | [rbp-16]
; |-------------------| <- RSP points here
; Low addresses

; Access local variables:
mov [rbp-8], rax   ; Store in local var 1
mov rbx, [rbp-16]  ; Load from local var 2`
    },
    {
      title: 'Try It: Interactive Stack',
      type: 'interactive',
      component: 'StackVisualiser'
    }
  ]
};
