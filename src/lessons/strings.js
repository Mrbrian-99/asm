export default {
  id: 'strings',
  title: 'String Operations',
  icon: '🔤',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `In Assembly, a string is just an array of bytes.
Most C-style strings end with a NULL byte (0x00).
Registers typically used: RSI (source), RDI (destination).`
    },
    {
      title: 'String Length (STRLEN)',
      type: 'code-annotated',
      content: `; Loop until we find the NULL terminator (0x00)
mov rcx, 0         ; Counter = 0
.length_loop:
  cmp byte [rsi+rcx], 0 ; Check byte at RSI + RCX
  je .length_done  ; If 0, we reached the end
  inc rcx          ; Next byte
  jmp .length_loop
.length_done:
; Length is now in RCX`
    },
    {
      title: 'String Compare (STRCMP)',
      type: 'code-annotated',
      content: `; Compare two strings byte by byte
mov rcx, 0         ; Index = 0
.cmp_loop:
  mov al, [rsi+rcx] ; Byte from string 1
  mov bl, [rdi+rcx] ; Byte from string 2
  cmp al, bl
  jne .strings_diff ; Not equal!
  
  cmp al, 0        ; End of string?
  je .strings_same ; Reached end without differences
  
  inc rcx
  jmp .cmp_loop
.strings_diff:
  ; Strings are different
.strings_same:
  ; Strings match`
    },
    {
      title: 'String Reverse',
      type: 'code-annotated',
      content: `; Two-pointer swap algorithm (in-place)
; Assuming RSI = start, RDI = end
.rev_loop:
  cmp rsi, rdi     ; Pointers crossed?
  jge .rev_done
  
  ; Swap bytes
  mov al, [rsi]
  mov bl, [rdi]
  mov [rsi], bl
  mov [rdi], al
  
  ; Move pointers
  inc rsi          ; Move start forward
  dec rdi          ; Move end backward
  jmp .rev_loop
.rev_done:`
    },
    {
      title: 'To Uppercase (Bit Hack)',
      type: 'code-annotated',
      content: `; ASCII trick: 
; 'a' = 0x61 (01100001)
; 'A' = 0x41 (01000001)
; Difference is bit 5! We can use AND to clear it.
; AND with 0xDF (11011111)

mov rcx, 0
.upper_loop:
  mov al, [rsi+rcx]
  cmp al, 0
  je .upper_done
  
  cmp al, 'a'      ; Is it lower case?
  jl .skip
  cmp al, 'z'
  jg .skip
  
  and al, 0xDF     ; Clear bit 5 -> UPPERCASE
  mov [rsi+rcx], al
  
.skip:
  inc rcx
  jmp .upper_loop
.upper_done:`
    },
    {
      title: 'Try It: String Manipulator',
      type: 'interactive',
      component: 'StringTools'
    }
  ]
};
