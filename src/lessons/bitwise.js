export default {
  id: 'bitwise',
  title: { en: 'Bitwise Logic', fr: 'Logique bit à bit' },
  icon: '0️⃣1️⃣',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `Bitwise operations work on individual bits (0s and 1s).
They are the FASTEST instructions the CPU can run.
Used for masking, toggling, and fast math.`,
        fr: `Les opérations bit à bit agissent sur chaque bit individuellement (0 et 1).
Ce sont les instructions les PLUS RAPIDES que le processeur peut exécuter.
Utilisées pour le masquage, l'inversion de bits et les calculs rapides.`
      }
    },
    {
      title: { en: 'AND (Masking / Intersecting)', fr: 'AND (masquage / intersection)' },
      type: 'code-annotated',
      content: {
        en: `; AND: Returns 1 only if BOTH bits are 1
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
; If RAX is 0 -> even, If RAX is 1 -> odd`,
        fr: `; AND : retourne 1 seulement si LES DEUX bits valent 1
; Table de vérité :
; 0 AND 0 = 0
; 0 AND 1 = 0
; 1 AND 0 = 0
; 1 AND 1 = 1

mov rax, 0b1010
and rax, 0b1100  ; Résultat = 0b1000

; Exemple : vérifier si pair
; Les nombres pairs ont toujours 0 sur le bit le plus bas
mov rax, [value]
and rax, 1
; Si RAX vaut 0 -> pair, si RAX vaut 1 -> impair`
      }
    },
    {
      title: { en: 'OR (Combining / Setting bits)', fr: 'OR (combinaison / mise à 1 de bits)' },
      type: 'code-annotated',
      content: {
        en: `; OR: Returns 1 if EITHER bit is 1
; Truth Table:
; 0 OR 0 = 0
; 0 OR 1 = 1
; 1 OR 0 = 1
; 1 OR 1 = 1

mov rax, 0b1010
or  rax, 0b0101  ; Result = 0b1111

; Used to set specific flags on without changing others`,
        fr: `; OR : retourne 1 si AU MOINS UN des deux bits vaut 1
; Table de vérité :
; 0 OR 0 = 0
; 0 OR 1 = 1
; 1 OR 0 = 1
; 1 OR 1 = 1

mov rax, 0b1010
or  rax, 0b0101  ; Résultat = 0b1111

; Utilisé pour activer des drapeaux spécifiques sans modifier les autres`
      }
    },
    {
      title: { en: 'XOR (Toggling / Differences)', fr: 'XOR (inversion / différences)' },
      type: 'code-annotated',
      content: {
        en: `; XOR (Exclusive OR): Returns 1 if bits are DIFFERENT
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
; This is the basis for simple encryption!`,
        fr: `; XOR (OU exclusif) : retourne 1 si les bits sont DIFFÉRENTS
; Table de vérité :
; 0 XOR 0 = 0
; 0 XOR 1 = 1
; 1 XOR 0 = 1
; 1 XOR 1 = 0

mov rax, 0b1010
xor rax, 0b1100  ; Résultat = 0b0110

; Propriété spéciale 1 : auto-annulation (A XOR A = 0)
xor rax, rax     ; MOYEN LE PLUS RAPIDE de mettre un registre à 0 !

; Propriété spéciale 2 : identité (A XOR B XOR B = A)
; C'est la base du chiffrement simple !`
      }
    },
    {
      title: { en: 'Bit Tricks (Pro-level)', fr: 'Astuces bit à bit (niveau pro)' },
      type: 'code-annotated',
      content: {
        en: `; Check if even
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
and rax, rbx`,
        fr: `; Vérifier si pair
and rax, 1           ; Le bit le plus bas est-il à 1 ?

; Vider le registre
xor rax, rax         ; Met RAX à 0

; Vérifier si puissance de 2
; Si n & (n-1) == 0, alors n est une puissance de 2
mov rbx, rax
dec rbx
and rax, rbx

; Échanger deux registres sans variable temporaire !
xor rax, rbx
xor rbx, rax
xor rax, rbx

; Trouver le bit le plus bas à 1
mov rbx, rax
neg rbx
and rax, rbx

; Désactiver le bit le plus bas à 1
mov rbx, rax
dec rbx
and rax, rbx`
      }
    },
    {
      title: { en: 'Try It: Bitwise Viewer', fr: 'Essayez : visualiseur bit à bit' },
      type: 'interactive',
      component: 'BitwiseChallenge'
    }
  ]
};
