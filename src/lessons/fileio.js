export default {
  id: 'fileio',
  title: { en: 'File I/O Syscalls', fr: 'Appels système E/S fichiers' },
  icon: '📄',
  xpReward: 100,
  sections: [
    {
      title: { en: 'Introduction', fr: 'Introduction' },
      type: 'text',
      content: {
        en: `Files in Linux are handled via Syscalls.
Every file opened gets a File Descriptor (a number).
Standard Descriptors:
  0 = stdin (keyboard)
  1 = stdout (screen)
  2 = stderr (errors)`,
        fr: `Les fichiers sous Linux sont gérés via des appels système.
Chaque fichier ouvert reçoit un descripteur de fichier (un numéro).
Descripteurs standard :
  0 = stdin (clavier)
  1 = stdout (écran)
  2 = stderr (erreurs)`
      }
    },
    {
      title: { en: 'Open Flags (RSI)', fr: 'Drapeaux d\'ouverture (RSI)' },
      type: 'table',
      headers: {
        en: ['Flag Name', 'Hex Value', 'Description'],
        fr: ['Nom du drapeau', 'Valeur hex', 'Description']
      },
      rows: [
        ['O_RDONLY', '0x0', { en: 'Read only', fr: 'Lecture seule' }],
        ['O_WRONLY', '0x1', { en: 'Write only', fr: 'Écriture seule' }],
        ['O_RDWR', '0x2', { en: 'Read and Write', fr: 'Lecture et écriture' }],
        ['O_CREAT', '0x40', { en: 'Create if not exists', fr: 'Créer s\'il n\'existe pas' }],
        ['O_TRUNC', '0x200', { en: 'Truncate to 0 length', fr: 'Tronquer à une longueur de 0' }],
        ['O_APPEND', '0x400', { en: 'Append mode', fr: 'Mode ajout' }]
      ]
    },
    {
      title: { en: 'sys_read (Syscall 0)', fr: 'sys_read (appel système 0)' },
      type: 'code-annotated',
      content: {
        en: `; Read from a file descriptor
mov rax, 0         ; sys_read
mov rdi, [fd]      ; File descriptor
mov rsi, buffer    ; Where to store data
mov rdx, 1024      ; Max bytes to read
syscall
; RAX = number of bytes read (or negative error)`,
        fr: `; Lire depuis un descripteur de fichier
mov rax, 0         ; sys_read
mov rdi, [fd]      ; Descripteur de fichier
mov rsi, buffer    ; Où stocker les données
mov rdx, 1024      ; Nombre max d'octets à lire
syscall
; RAX = nombre d'octets lus (ou erreur négative)`
      }
    },
    {
      title: { en: 'sys_write (Syscall 1)', fr: 'sys_write (appel système 1)' },
      type: 'code-annotated',
      content: {
        en: `; Write to a file descriptor
mov rax, 1         ; sys_write
mov rdi, [fd]      ; File descriptor (e.g. 1 for stdout)
mov rsi, buffer    ; Data to write
mov rdx, [len]     ; Number of bytes
syscall
; RAX = number of bytes written`,
        fr: `; Écrire vers un descripteur de fichier
mov rax, 1         ; sys_write
mov rdi, [fd]      ; Descripteur de fichier (ex. 1 pour stdout)
mov rsi, buffer    ; Données à écrire
mov rdx, [len]     ; Nombre d'octets
syscall
; RAX = nombre d'octets écrits`
      }
    },
    {
      title: { en: 'sys_open (Syscall 2) & sys_close (Syscall 3)', fr: 'sys_open (appel système 2) et sys_close (appel système 3)' },
      type: 'code-annotated',
      content: {
        en: `; Step 1: Open file
mov rax, 2         ; sys_open
mov rdi, filename  ; Path to file
mov rsi, 0x41      ; O_WRONLY | O_CREAT
mov rdx, 0o644     ; Permissions (rw-r--r--)
syscall
mov [fd], rax      ; Save returned File Descriptor

; Step 2: (Do read/write operations with fd)

; Step 3: Close file
mov rax, 3         ; sys_close
mov rdi, [fd]      ; File descriptor to close
syscall`,
        fr: `; Étape 1 : Ouvrir le fichier
mov rax, 2         ; sys_open
mov rdi, filename  ; Chemin du fichier
mov rsi, 0x41      ; O_WRONLY | O_CREAT
mov rdx, 0o644     ; Permissions (rw-r--r--)
syscall
mov [fd], rax      ; Sauvegarder le descripteur de fichier retourné

; Étape 2 : (Effectuer des opérations lecture/écriture avec fd)

; Étape 3 : Fermer le fichier
mov rax, 3         ; sys_close
mov rdi, [fd]      ; Descripteur de fichier à fermer
syscall`
      }
    },
    {
      title: { en: 'Try It: File I/O Simulator', fr: 'Essayez : simulateur E/S fichiers' },
      type: 'interactive',
      component: 'FileSimulator'
    }
  ]
};
