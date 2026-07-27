import registers from './registers.js';
import stack from './stack.js';
import arithmetic from './arithmetic.js';
import bitwise from './bitwise.js';
import strings from './strings.js';
import fileio from './fileio.js';

export const lessons = [registers, stack, arithmetic, bitwise, strings, fileio];

export const getLessonById = (id) => lessons.find(l => l.id === id);
