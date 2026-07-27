export default {
  id: 'stack',
  title: { en: 'The Stack', fr: 'La pile' },
  icon: '📚',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `The STACK is memory for temporary storage.
It grows DOWNWARD (from high to low addresses).

Key registers:
- RSP : Stack Pointer (top of stack)
- RBP : Base Pointer (frame reference)

Key instructions:
- PUSH : Put value on stack (RSP -= 8)
- POP  : Take value from stack (RSP += 8)
- CALL : Push return address, jump to function
- RET  : Pop return address, jump back`,
        fr: `La PILE est une zone mémoire pour le stockage temporaire.
Elle croît vers le BAS (des adresses hautes vers les basses).

Registres clés :
- RSP : Pointeur de pile (sommet de la pile)
- RBP : Pointeur de base (référence de trame)

Instructions clés :
- PUSH : Placer une valeur sur la pile (RSP -= 8)
- POP  : Retirer une valeur de la pile (RSP += 8)
- CALL : Empiler l'adresse de retour, sauter à la fonction
- RET  : Dépiler l'adresse de retour, revenir à l'appelant`
      }
    },
    {
      title: { en: 'PUSH / POP Demonstration', fr: 'Démonstration PUSH / POP' },
      type: 'code-annotated',
      content: {
        en: `; Before: RSP = 0xFFFF0000
push 0x41      ; Push 'A' onto stack
; Effect: RSP decreases by 8 (0xFFFEFFF8)
; Value stored at [RSP]

pop rax        ; Pop value into RAX
; Effect: Value loaded from [RSP] into RAX
; RSP increases by 8 (back to 0xFFFF0000)`,
        fr: `; Avant : RSP = 0xFFFF0000
push 0x41      ; Empiler 'A' sur la pile
; Effet : RSP diminue de 8 (0xFFFEFFF8)
; Valeur stockée à [RSP]

pop rax        ; Dépiler la valeur dans RAX
; Effet : Valeur chargée depuis [RSP] dans RAX
; RSP augmente de 8 (retour à 0xFFFF0000)`
      }
    },
    {
      title: { en: 'Function Call Stack', fr: 'Pile d\'appel de fonction' },
      type: 'code-annotated',
      content: {
        en: `; === FUNCTION CALL STACK ===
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
ret              ; Return to caller`,
        fr: `; === PILE D'APPEL DE FONCTION ===
; Lors d'un CALL vers une fonction :
; 1. L'adresse de retour est empilée
; 2. Saut vers la fonction
; 3. La fonction configure sa trame de pile
; 4. RET dépile l'adresse et saute en arrière

; Prologue de fonction typique :
push rbp         ; Sauvegarder l'ancien pointeur de base
mov rbp, rsp     ; Définir le nouveau pointeur de base
sub rsp, 32      ; Allouer les variables locales

; Épilogue de fonction typique :
mov rsp, rbp     ; Restaurer le pointeur de pile
pop rbp          ; Restaurer l'ancien pointeur de base
ret              ; Retour à l'appelant`
      }
    },
    {
      title: { en: 'Stack Frame Layout', fr: 'Organisation de la trame de pile' },
      type: 'code-annotated',
      content: {
        en: `; === STACK FRAME LAYOUT ===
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
mov rbx, [rbp-16]  ; Load from local var 2`,
        fr: `; === ORGANISATION DE LA TRAME DE PILE ===
; Adresses hautes
; |-------------------|
; | Données appelant  |
; |-------------------|
; | Adresse retour    | <- Empilée par CALL
; |-------------------|
; | RBP sauvegardé    | <- push rbp
; |-------------------| <- RBP pointe ici
; | Variable locale 1 | [rbp-8]
; |-------------------|
; | Variable locale 2 | [rbp-16]
; |-------------------| <- RSP pointe ici
; Adresses basses

; Accéder aux variables locales :
mov [rbp-8], rax   ; Stocker dans la variable locale 1
mov rbx, [rbp-16]  ; Charger depuis la variable locale 2`
      }
    },
    {
      title: { en: 'Try It: Interactive Stack', fr: 'Essayez : pile interactive' },
      type: 'interactive',
      component: 'StackVisualiser'
    }
  ]
};
