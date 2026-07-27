export default {
  id: 'arithmetic',
  title: { en: 'Arithmetic', fr: 'Arithmétique' },
  icon: '🧮',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `Assembly uses these instructions for math:
- ADD  : Addition
- SUB  : Subtraction
- IMUL : Signed multiplication
- IDIV : Signed division (result in RAX, remainder in RDX)
- SHL  : Left shift (multiply by 2)
- SHR  : Right shift (divide by 2)`,
        fr: `L'assembleur utilise ces instructions pour les calculs :
- ADD  : Addition
- SUB  : Soustraction
- IMUL : Multiplication signée
- IDIV : Division signée (quotient dans RAX, reste dans RDX)
- SHL  : Décalage à gauche (multiplier par 2)
- SHR  : Décalage à droite (diviser par 2)`
      }
    },
    {
      title: { en: 'Addition & Subtraction', fr: 'Addition et soustraction' },
      type: 'code-annotated',
      content: {
        en: `; HOW ADD WORKS:
mov rax, [num1]    ; Load first number into RAX
add rax, [num2]    ; RAX = RAX + num2
; Result is now in RAX

; HOW SUB WORKS:
mov rax, [num1]    ; Load first number into RAX
sub rax, [num2]    ; RAX = RAX - num2
; Result is now in RAX`,
        fr: `; COMMENT FONCTIONNE ADD :
mov rax, [num1]    ; Charger le premier nombre dans RAX
add rax, [num2]    ; RAX = RAX + num2
; Le résultat est maintenant dans RAX

; COMMENT FONCTIONNE SUB :
mov rax, [num1]    ; Charger le premier nombre dans RAX
sub rax, [num2]    ; RAX = RAX - num2
; Le résultat est maintenant dans RAX`
      }
    },
    {
      title: { en: 'Multiplication', fr: 'Multiplication' },
      type: 'code-annotated',
      content: {
        en: `; HOW IMUL WORKS:
mov rax, [num1]    ; Load first number
imul rax, [num2]   ; RAX = RAX * num2
; For larger results, use: imul rbx
; Result in RDX:RAX (128-bit)`,
        fr: `; COMMENT FONCTIONNE IMUL :
mov rax, [num1]    ; Charger le premier nombre
imul rax, [num2]   ; RAX = RAX * num2
; Pour des résultats plus grands, utiliser : imul rbx
; Résultat dans RDX:RAX (128 bits)`
      }
    },
    {
      title: { en: 'Division', fr: 'Division' },
      type: 'code-annotated',
      content: {
        en: `; HOW IDIV WORKS:
mov rax, [num1]    ; Dividend in RAX
xor rdx, rdx       ; IMPORTANT: Clear RDX first!
idiv qword [num2]  ; RAX = quotient, RDX = remainder
; WARNING: Division by zero causes crash!`,
        fr: `; COMMENT FONCTIONNE IDIV :
mov rax, [num1]    ; Dividende dans RAX
xor rdx, rdx       ; IMPORTANT : vider RDX d'abord !
idiv qword [num2]  ; RAX = quotient, RDX = reste
; ATTENTION : une division par zéro provoque un plantage !`
      }
    },
    {
      title: { en: 'Fast Multiplication & Division (Shifts)', fr: 'Multiplication et division rapides (décalages)' },
      type: 'code-annotated',
      content: {
        en: `; HOW SHIFTS WORK (Fast x2 or /2):
shl rax, 1    ; RAX = RAX * 2  (shift left)
shl rax, 3    ; RAX = RAX * 8  (shift left 3)
shr rax, 1    ; RAX = RAX / 2  (shift right)
; Shifts are FASTER than MUL/DIV!`,
        fr: `; COMMENT FONCTIONNENT LES DÉCALAGES (×2 ou ÷2 rapides) :
shl rax, 1    ; RAX = RAX * 2  (décalage à gauche)
shl rax, 3    ; RAX = RAX * 8  (décalage à gauche de 3)
shr rax, 1    ; RAX = RAX / 2  (décalage à droite)
; Les décalages sont PLUS RAPIDES que MUL/DIV !`
      }
    },
    {
      title: { en: 'Try It: Arithmetic Simulator', fr: 'Essayez : simulateur arithmétique' },
      type: 'interactive',
      component: 'Calculator'
    }
  ]
};
