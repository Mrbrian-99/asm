export default function renderAdvanced() {
  setTimeout(initAdvanced, 0);

  return `
    <div style="margin-bottom: 3rem; text-align: center;">
      <h1 class="glow-text">Advanced Assembly Concepts</h1>
      <p style="color: var(--text-secondary);">Deep dives into memory formatting and networking.</p>
    </div>
    
    <div style="display: flex; flex-direction: column; gap: 4rem;">
      
      <!-- Memory Dump Explorer -->
      <section>
        <h2 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem;">
          <i data-lucide="database" style="color: var(--accent-blue);"></i> Memory Dump Explorer
        </h2>
        <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
          <div style="flex: 2; min-width: 300px;">
            <div class="card" style="margin-bottom: 1rem;">
              <textarea id="mem-input" style="width: 100%; height: 80px; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace; margin-bottom: 1rem;">ASM Toolkit - Memory Dump Demo Data!
This is sample data for demonstration.
ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</textarea>
              <div style="display: flex; gap: 1rem;">
                <button id="btn-mem-update" class="btn btn-primary">Update Memory</button>
                <div style="flex: 1; display: flex; align-items: center; background: var(--bg-primary); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0 0.5rem;">
                  <i data-lucide="search" style="color: var(--text-secondary); width: 16px;"></i>
                  <input type="text" id="mem-search" placeholder="Search hex or ASCII..." style="background: transparent; border: none; color: var(--text-primary); padding: 0.5rem; outline: none; width: 100%;" />
                </div>
              </div>
            </div>
            
            <div class="card" style="background: var(--bg-code); overflow-x: auto;">
              <pre id="mem-viewer" style="font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; margin: 0; min-height: 200px;"></pre>
            </div>
          </div>
          
          <div style="flex: 1; min-width: 300px;">
            <div class="card" style="height: 100%; background: var(--bg-secondary);">
              <h3 style="margin-bottom: 1rem;">memdump.asm Concept</h3>
              <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">The original memdump.asm works by passing an address and a length to a print function.</p>
              <pre class="code-block" style="font-size: 0.75rem; background: var(--bg-primary);"><code>; Print 16 bytes per line
mov rcx, 16      ; Bytes per row

.print_hex:
  mov al, [rsi]  ; Get byte
  call print_hex_byte
  
  ; Format spaces
  ; ...
  
  inc rsi        ; Next byte
  dec rcx
  jnz .print_hex
  
  ; Then print ASCII representation
  ; Replace unprintable chars with '.'</code></pre>
            </div>
          </div>
        </div>
      </section>

      <!-- HTTP Server Explainer -->
      <section>
        <h2 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem;">
          <i data-lucide="globe" style="color: var(--accent-green);"></i> Assembly HTTP Server Explainer
        </h2>
        <div class="card">
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">How does <code>httpserver.asm</code> serve web pages? It uses Linux socket syscalls.</p>
          
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; position: relative;">
            <div style="position: absolute; top: 50%; left: 0; right: 0; height: 2px; background: var(--border); z-index: 1;"></div>
            
            ${['socket', 'bind', 'listen', 'accept', 'read', 'write'].map((step, i) => `
              <div class="http-step" style="position: relative; z-index: 2; background: var(--bg-card); border: 2px solid var(--${i===0?'accent-green':'border'}); border-radius: 50%; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;" data-index="${i}">
                ${step}
              </div>
            `).join('')}
          </div>
          
          <div id="http-info-box" style="background: var(--bg-secondary); border: 1px solid var(--accent-green); border-radius: var(--radius-md); padding: 1.5rem; min-height: 150px;">
            <h3 style="color: var(--accent-green); margin-bottom: 0.5rem;">Step 1: sys_socket</h3>
            <pre class="code-block" style="background: var(--bg-primary); margin-bottom: 1rem;"><code>mov rax, 41      ; sys_socket
mov rdi, 2       ; AF_INET (IPv4)
mov rsi, 1       ; SOCK_STREAM (TCP)
mov rdx, 0       ; Protocol 0
syscall
mov [server_fd], rax</code></pre>
            <p>Creates a network endpoint and returns a file descriptor.</p>
          </div>
        </div>
      </section>
      
    </div>
  `;
}

function initAdvanced() {
  // --- Memory Viewer Logic ---
  const inputEl = document.getElementById('mem-input');
  const searchEl = document.getElementById('mem-search');
  const viewerEl = document.getElementById('mem-viewer');
  
function updateMemDump() {
    if (!viewerEl || !inputEl) return;
    const text = inputEl.value ?? '';
    const search = (searchEl?.value || '').toLowerCase();

    if (text.length === 0) {
      viewerEl.innerHTML = '<p style="color: var(--text-secondary);">Memory is empty — paste some data and click Update.</p>';
      return;
    }
    
    let html = '<div style="display: flex; font-weight: bold; color: var(--text-secondary); border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 0.5rem;">';
    html += '<div style="width: 140px;">Address</div><div style="flex: 1;">Hex</div><div style="width: 150px;">ASCII</div></div>';
    
    let baseAddr = 0x400000;
    
    for (let i = 0; i < text.length; i += 16) {
      let chunk = text.slice(i, i + 16);
      let hexStr = '';
      let asciiStr = '';
      
      for (let j = 0; j < 16; j++) {
        if (j < chunk.length) {
          const charCode = chunk.charCodeAt(j);
          let h = charCode.toString(16).padStart(2, '0').toUpperCase();
          let c = (charCode >= 32 && charCode <= 126) ? chunk[j] : '.';
          const safeC = c.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          
          let highlight = false;
          if (search) {
            if (h.toLowerCase().includes(search) || c.toLowerCase().includes(search)) {
              highlight = true;
            }
          }
          
          if (highlight) {
            hexStr += `<span style="background: var(--accent-amber); color: var(--bg-primary);">${h}</span> `;
            asciiStr += `<span style="background: var(--accent-amber); color: var(--bg-primary);">${safeC}</span>`;
          } else {
            hexStr += h + ' ';
            asciiStr += safeC;
          }
        } else {
          hexStr += '   ';
          asciiStr += ' ';
        }
        if (j === 7) hexStr += ' ';
      }
      
      const addrHex = (baseAddr + i).toString(16).padStart(16, '0').toUpperCase();
      
      html += `
        <div style="display: flex; margin-bottom: 0.25rem;">
          <div style="width: 140px; color: var(--accent-blue);">${addrHex}</div>
          <div style="flex: 1; color: var(--accent-green);">${hexStr}</div>
          <div style="width: 150px; color: var(--text-primary);">${asciiStr}</div>
        </div>
      `;
    }
    
    viewerEl.innerHTML = html;
  }
  
  if (document.getElementById('btn-mem-update')) {
    document.getElementById('btn-mem-update').addEventListener('click', updateMemDump);
    if (searchEl) searchEl.addEventListener('input', updateMemDump);
    updateMemDump();
  }
  
  // --- HTTP Explainer Logic ---
  const stepsData = [
    {
      title: "Step 1: sys_socket",
      code: `mov rax, 41      ; sys_socket
mov rdi, 2       ; AF_INET (IPv4)
mov rsi, 1       ; SOCK_STREAM (TCP)
mov rdx, 0       ; Protocol 0
syscall
mov [server_fd], rax`,
      desc: "Creates a network endpoint and returns a file descriptor."
    },
    {
      title: "Step 2: sys_bind",
      code: `mov rax, 49      ; sys_bind
mov rdi, [server_fd]
mov rsi, sockaddr_in ; Struct with port 8080
mov rdx, 16      ; Length of struct
syscall`,
      desc: "Binds the socket to a specific port and IP address (INADDR_ANY)."
    },
    {
      title: "Step 3: sys_listen",
      code: `mov rax, 50      ; sys_listen
mov rdi, [server_fd]
mov rsi, 5       ; Backlog queue size
syscall`,
      desc: "Tells the OS we are ready to accept incoming connections."
    },
    {
      title: "Step 4: sys_accept",
      code: `mov rax, 43      ; sys_accept
mov rdi, [server_fd]
mov rsi, 0       ; NULL
mov rdx, 0       ; NULL
syscall
mov [client_fd], rax`,
      desc: "Blocks until a client connects, returns a NEW file descriptor for that client."
    },
    {
      title: "Step 5: sys_read",
      code: `mov rax, 0       ; sys_read
mov rdi, [client_fd]
mov rsi, buffer
mov rdx, 1024
syscall`,
      desc: "Reads the incoming HTTP GET request from the browser."
    },
    {
      title: "Step 6: sys_write",
      code: `mov rax, 1       ; sys_write
mov rdi, [client_fd]
mov rsi, http_response ; "HTTP/1.1 200 OK..."
mov rdx, response_len
syscall

; Then close the client socket
mov rax, 3       ; sys_close
mov rdi, [client_fd]
syscall`,
      desc: "Sends the HTTP headers and HTML payload back to the browser, then closes the connection."
    }
  ];
  
  const stepBtns = document.querySelectorAll('.http-step');
  const infoBox = document.getElementById('http-info-box');
  
  stepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Reset colors
      stepBtns.forEach(b => {
        b.style.borderColor = 'var(--border)';
        b.style.color = 'var(--text-primary)';
      });
      // Set active
      btn.style.borderColor = 'var(--accent-green)';
      btn.style.color = 'var(--accent-green)';
      
      const data = stepsData[parseInt(btn.dataset.index, 10)];
      if (!data || !infoBox) return;
      const safeCode = data.code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      infoBox.innerHTML = `
        <h3 style="color: var(--accent-green); margin-bottom: 0.5rem;">${data.title}</h3>
        <pre class="code-block" style="background: var(--bg-primary); margin-bottom: 1rem;"><code>${safeCode}</code></pre>
        <p>${data.desc}</p>
      `;
    });
  });
}
