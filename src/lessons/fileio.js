export default {
  id: 'fileio',
  title: 'File I/O Syscalls',
  icon: '📄',
  xpReward: 100,
  sections: [
    {
      title: 'Introduction',
      type: 'text',
      content: `Files in Linux are handled via Syscalls.
Every file opened gets a File Descriptor (a number).
Standard Descriptors:
  0 = stdin (keyboard)
  1 = stdout (screen)
  2 = stderr (errors)`
    },
    {
      title: 'Open Flags (RSI)',
      type: 'table',
      headers: ['Flag Name', 'Hex Value', 'Description'],
      rows: [
        ['O_RDONLY', '0x0', 'Read only'],
        ['O_WRONLY', '0x1', 'Write only'],
        ['O_RDWR', '0x2', 'Read and Write'],
        ['O_CREAT', '0x40', 'Create if not exists'],
        ['O_TRUNC', '0x200', 'Truncate to 0 length'],
        ['O_APPEND', '0x400', 'Append mode']
      ]
    },
    {
      title: 'sys_read (Syscall 0)',
      type: 'code-annotated',
      content: `; Read from a file descriptor
mov rax, 0         ; sys_read
mov rdi, [fd]      ; File descriptor
mov rsi, buffer    ; Where to store data
mov rdx, 1024      ; Max bytes to read
syscall
; RAX = number of bytes read (or negative error)`
    },
    {
      title: 'sys_write (Syscall 1)',
      type: 'code-annotated',
      content: `; Write to a file descriptor
mov rax, 1         ; sys_write
mov rdi, [fd]      ; File descriptor (e.g. 1 for stdout)
mov rsi, buffer    ; Data to write
mov rdx, [len]     ; Number of bytes
syscall
; RAX = number of bytes written`
    },
    {
      title: 'sys_open (Syscall 2) & sys_close (Syscall 3)',
      type: 'code-annotated',
      content: `; Step 1: Open file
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
syscall`
    },
    {
      title: 'Try It: File I/O Simulator',
      type: 'interactive',
      component: 'FileSimulator'
    }
  ]
};
