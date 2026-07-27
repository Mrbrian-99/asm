export default {
  id: 'strings',
  title: { en: 'String Operations', fr: 'Opérations sur les chaînes' },
  icon: '🔤',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `In Assembly, a string is just an array of bytes.
Most C-style strings end with a NULL byte (0x00).
Registers typically used: RSI (source), RDI (destination).`,
        fr: `En assembleur, une chaîne est simplement un tableau d'octets.
La plupart des chaînes de style C se terminent par un octet NULL (0x00).
Registres généralement utilisés : RSI (source), RDI (destination).`
      }
    },
    {
      title: { en: 'String Length (STRLEN)', fr: 'Longueur de chaîne (STRLEN)' },
      type: 'code-annotated',
      content: {
        en: `; Loop until we find the NULL terminator (0x00)
mov rcx, 0         ; Counter = 0
.length_loop:
  cmp byte [rsi+rcx], 0 ; Check byte at RSI + RCX
  je .length_done  ; If 0, we reached the end
  inc rcx          ; Next byte
  jmp .length_loop
.length_done:
; Length is now in RCX`,
        fr: `; Boucler jusqu'à trouver le terminateur NULL (0x00)
mov rcx, 0         ; Compteur = 0
.length_loop:
  cmp byte [rsi+rcx], 0 ; Vérifier l'octet à RSI + RCX
  je .length_done  ; Si 0, on a atteint la fin
  inc rcx          ; Octet suivant
  jmp .length_loop
.length_done:
; La longueur est maintenant dans RCX`
      }
    },
    {
      title: { en: 'String Compare (STRCMP)', fr: 'Comparaison de chaînes (STRCMP)' },
      type: 'code-annotated',
      content: {
        en: `; Compare two strings byte by byte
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
  ; Strings match`,
        fr: `; Comparer deux chaînes octet par octet
mov rcx, 0         ; Index = 0
.cmp_loop:
  mov al, [rsi+rcx] ; Octet de la chaîne 1
  mov bl, [rdi+rcx] ; Octet de la chaîne 2
  cmp al, bl
  jne .strings_diff ; Pas égales !
  
  cmp al, 0        ; Fin de chaîne ?
  je .strings_same ; Fin atteinte sans différence
  
  inc rcx
  jmp .cmp_loop
.strings_diff:
  ; Les chaînes sont différentes
.strings_same:
  ; Les chaînes correspondent`
      }
    },
    {
      title: { en: 'String Reverse', fr: 'Inversion de chaîne' },
      type: 'code-annotated',
      content: {
        en: `; Two-pointer swap algorithm (in-place)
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
.rev_done:`,
        fr: `; Algorithme d'échange à deux pointeurs (sur place)
; En supposant RSI = début, RDI = fin
.rev_loop:
  cmp rsi, rdi     ; Les pointeurs se sont-ils croisés ?
  jge .rev_done
  
  ; Échanger les octets
  mov al, [rsi]
  mov bl, [rdi]
  mov [rsi], bl
  mov [rdi], al
  
  ; Déplacer les pointeurs
  inc rsi          ; Avancer le début
  dec rdi          ; Reculer la fin
  jmp .rev_loop
.rev_done:`
      }
    },
    {
      title: { en: 'To Uppercase (Bit Hack)', fr: 'Passer en majuscules (astuce bit à bit)' },
      type: 'code-annotated',
      content: {
        en: `; ASCII trick: 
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
.upper_done:`,
        fr: `; Astuce ASCII :
; 'a' = 0x61 (01100001)
; 'A' = 0x41 (01000001)
; La différence est le bit 5 ! On peut utiliser AND pour l'effacer.
; AND avec 0xDF (11011111)

mov rcx, 0
.upper_loop:
  mov al, [rsi+rcx]
  cmp al, 0
  je .upper_done
  
  cmp al, 'a'      ; Est-ce une minuscule ?
  jl .skip
  cmp al, 'z'
  jg .skip
  
  and al, 0xDF     ; Effacer le bit 5 -> MAJUSCULE
  mov [rsi+rcx], al
  
.skip:
  inc rcx
  jmp .upper_loop
.upper_done:`
      }
    },
    {
      title: { en: 'Try It: String Manipulator', fr: 'Essayez : manipulateur de chaînes' },
      type: 'interactive',
      component: 'StringTools'
    }
  ]
};
