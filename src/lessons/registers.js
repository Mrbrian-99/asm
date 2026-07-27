export default {
  id: 'registers',
  title: { en: 'x64 Registers', fr: 'Registres x64' },
  icon: '🔧',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `x64 has 16 general-purpose 64-bit registers.
Each can be accessed in different sizes:`,
        fr: `x64 dispose de 16 registres à usage général de 64 bits.
Chacun peut être accédé en différentes tailles :`
      }
    },
    {
      title: { en: 'Register Size Table', fr: 'Tableau des tailles de registres' },
      type: 'table',
      headers: {
        en: ['64-bit', '32-bit', '16-bit', '8-bit (low)'],
        fr: ['64 bits', '32 bits', '16 bits', '8 bits (bas)']
      },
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
      title: { en: 'Register Purposes', fr: 'Rôles des registres' },
      type: 'code-annotated',
      content: {
        en: `; === REGISTER PURPOSES ===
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
RFLAGS - Status flags (ZF, CF, SF, OF...)`,
        fr: `; === RÔLES DES REGISTRES ===
RAX - Accumulateur, valeurs de retour, numéro d'appel système
RBX - Registre de base, sauvegardé par l'appelé
RCX - Compteur, 4e argument, compteur de boucle
RDX - Données, 3e argument, opérations E/S
RSI - Index source, 2e argument
RDI - Index destination, 1er argument
RBP - Pointeur de base, référence de trame de pile
RSP - Pointeur de pile, pointe toujours vers le sommet de la pile
R8  - 5e argument
R9  - 6e argument
R10 - Registre temporaire
R11 - Registre temporaire
R12-R15 - Sauvegardés par l'appelé (doivent être préservés)

; Registres spéciaux :
RIP - Pointeur d'instruction (emplacement du code courant)
RFLAGS - Drapeaux d'état (ZF, CF, SF, OF...)`
      }
    },
    {
      title: { en: 'System V AMD64 Calling Convention', fr: 'Convention d\'appel System V AMD64' },
      type: 'code-annotated',
      content: {
        en: `; === SYSTEM V AMD64 CALLING CONVENTION ===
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
; Result in RAX`,
        fr: `; === CONVENTION D'APPEL SYSTEM V AMD64 ===
; Arguments de fonction (dans l'ordre) :
; 1er : RDI
; 2e : RSI
; 3e : RDX
; 4e : RCX
; 5e : R8
; 6e : R9
; 7e+ : Sur la pile

; Valeur de retour : RAX (et RDX pour 128 bits)

; Sauvegardés par l'appelant (peuvent être écrasés) :
;   RAX, RCX, RDX, RSI, RDI, R8-R11

; Sauvegardés par l'appelé (doivent être préservés) :
;   RBX, RBP, R12-R15

; Exemple d'appel de fonction :
mov rdi, arg1    ; Premier argument
mov rsi, arg2    ; Deuxième argument
call myfunction  ; Appeler la fonction
; Résultat dans RAX`
      }
    },
    {
      title: { en: 'Linux Syscall Convention', fr: 'Convention des appels système Linux' },
      type: 'code-annotated',
      content: {
        en: `; === LINUX SYSCALL CONVENTION ===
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
syscall`,
        fr: `; === CONVENTION DES APPELS SYSTÈME LINUX ===
; Les appels système utilisent des registres différents des fonctions !
; Numéro d'appel système : RAX

; Arguments :
; 1er : RDI
; 2e : RSI
; 3e : RDX
; 4e : R10  (PAS RCX !)
; 5e : R8
; 6e : R9

; Valeur de retour : RAX (négatif = erreur)

; Appels système courants :
; 0  = sys_read(fd, buf, count)
; 1  = sys_write(fd, buf, count)
; 2  = sys_open(filename, flags, mode)
; 3  = sys_close(fd)
; 60 = sys_exit(status)

; Exemple (afficher 'Hello') :
mov rax, 1       ; sys_write
mov rdi, 1       ; stdout
mov rsi, msg     ; tampon
mov rdx, 5       ; longueur
syscall`
      }
    },
    {
      title: { en: 'Try It: View Register Values', fr: 'Essayez : voir les valeurs des registres' },
      type: 'interactive',
      component: 'RegisterBank'
    }
  ]
};
