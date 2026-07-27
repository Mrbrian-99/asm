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
}

{
  const cpu = new CPU();
  let hits = 0;
  cpu.onChange = () => { hits++; };
  const ex = new Executor(cpu);
  ex.load('mov rax, 42\nadd rax, 10\nsub rax, 2\nshl rax, 1');
  assert(typeof cpu.onChange === 'function', 'onChange preserved after reset/load');
  ex.run();
  assert(cpu.registers.rax === 100n, 'rax arithmetic chain = 100');
  assert(hits > 0, 'UI notify fired during run');
}

{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load(`
mov byte [0x1000], 'H'
mov byte [0x1001], 'i'
mov byte [0x1002], 10
mov rax, 1
mov rdi, 1
mov rsi, 0x1000
mov rdx, 3
syscall
`);
  ex.run();
  assert(cpu.stdout.includes('Hi'), `sys_write prints Hi (got: ${JSON.stringify(cpu.stdout)})`);
}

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
  ex.run();
  assert(cpu.registers.rax === 1n, 'je taken when ZF set');
}

{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.load('mov rax, 10\nmov rbx, 0\nidiv rbx');
  ex.run();
  assert(cpu.stdout.includes('Division by zero'), 'division by zero reported');
}

{
  const cpu = new CPU();
  const ex = new Executor(cpu);
  ex.maxSteps = 50;
  ex.load('loop:\njmp loop');
  let crashed = false;
  try { ex.run(); } catch (e) { crashed = /infinite loop|Execution limit/i.test(e.message); }
  assert(crashed || ex.steps >= 50, 'infinite loop hits step limit');
}

{
  assert(parseOperand("byte [0x1000]").type === 'memory', 'byte memory operand');
  assert(parseOperand("'A'").value === 65n, 'char immediate');
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log('\nAll simulator tests passed.');
