import { pathToFileURL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..', 'src');

const { parse, parseOperand } = await import(pathToFileURL(path.join(root, 'simulator/parser.js')).href);
const { Executor } = await import(pathToFileURL(path.join(root, 'simulator/executor.js')).href);
const { CPU } = await import(pathToFileURL(path.join(root, 'simulator/cpu.js')).href);

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    failed++;
    console.error('FAIL:', msg);
  } else {
    console.log('PASS:', msg);
  }
}

// --- Parser basics ---
{
  const { instructions, labels } = parse(`
; comment
mov rax, 42
add rax, 10
loop: xor rbx, rbx
jmp loop
`);
  assert(instructions.length === 4, 'parse multi-line program');
  assert(labels.loop === 2, 'label points to xor');
  assert(parse('').instructions.length === 0, 'empty code parses');
  assert(parse(null).instructions.length === 0, 'null code parses');
}

// --- Operand edge cases ---
{
  let threw = false;
  try { parseOperand(''); } catch { threw = true; }
  assert(threw, 'empty operand throws');
  assert(parseOperand('0xFF').value === 255n, 'hex immediate');
  assert(parseOperand('0b1010').value === 10n, 'binary immediate');
  assert(parseOperand("'A'").value === 65n, 'char immediate');
  assert(parseOperand('RAX').type === 'register', 'register case-insensitive');
}

// --- Executor happy path ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax, 42\nadd rax, 10\nsub rax, 2\nshl rax, 1');
  while (ex.step()) {}
  assert(cpu.registers.rax === 100n, 'rax arithmetic chain = 100');
}

// --- Flags / jumps ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load(`
mov rax, 5
cmp rax, 5
je equal
mov rax, 0
jmp done
equal:
mov rax, 1
done:
nop
`);
  while (ex.step()) {}
  assert(cpu.registers.rax === 1n, 'je taken when ZF set');
}

// --- Division by zero ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax, 10\nmov rbx, 0\nidiv rbx');
  while (ex.step()) {}
  assert(cpu.stdout.includes('Division by zero'), 'division by zero reported');
}

// --- Missing operand ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax');
  while (ex.step()) {}
  assert(cpu.stdout.includes('expects'), 'arity error reported');
}

// --- Unknown label ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('jmp nowhere');
  while (ex.step()) {}
  assert(cpu.stdout.includes('Unknown label'), 'unknown label reported');
}

// --- Stack push/pop ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax, 99\npush rax\nmov rax, 0\npop rbx');
  while (ex.step()) {}
  assert(cpu.registers.rbx === 99n, 'push/pop works');
}

// --- Infinite loop guard ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.maxSteps = 50;
  ex.load('loop:\njmp loop');
  let crashed = false;
  try {
    while (ex.step()) {}
  } catch (e) {
    crashed = /infinite loop|Execution limit/i.test(e.message);
  }
  // step() catches and returns false for instruction errors, but maxSteps throws before execute
  // Actually looking at executor - maxSteps throws from step() and Editor catches it.
  // In our loop, throw escapes. If not thrown, check steps.
  assert(crashed || ex.steps >= 50, 'infinite loop hits step limit');
}

// --- Stress: many instructions ---
{
  const lines = [];
  for (let i = 0; i < 500; i++) lines.push('inc rax');
  const cpu = new CPU();
  const ex = new Executor(cpu);
  const t0 = Date.now();
  ex.load(lines.join('\n'));
  while (ex.step()) {}
  const dt = Date.now() - t0;
  assert(cpu.registers.rax === 500n, 'stress 500 incs');
  assert(dt < 2000, `stress finished in ${dt}ms (<2s)`);
}

// --- Stress: repeated load/reset ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  for (let i = 0; i < 200; i++) {
    ex.load('mov rax, 1\nadd rax, 1');
    while (ex.step()) {}
    if (cpu.registers.rax !== 2n) {
      assert(false, `reload iteration ${i}`);
      break;
    }
  }
  assert(true, '200 load/run cycles stable');
}

// --- Bitwise ---
{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax, 0xFF\nand rax, 0x0F\nor rax, 0xF0\nxor rax, 0xFF');
  while (ex.step()) {}
  assert(cpu.registers.rax === 0n, 'bitwise chain');
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log('\nAll simulator tests passed.');
