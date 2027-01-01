import {createFixedInputRegistration, parseFixedNumberInput} from '@kubohiroya/turbowarp-extension-data-editor';
import type {FixedInputBinding, FixedInputEditorOptions, JsonValue, LiteralValue} from '@kubohiroya/turbowarp-extension-data-editor';
import {fixedInputBundle} from './fixed-input-schema.js';

const existingNumber = (value: LiteralValue): number => {
  if ((typeof value !== 'number' && typeof value !== 'string') ||
      (typeof value === 'string' && value.trim() === '')) throw new TypeError('Expected a numeric literal.');
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError('Expected a finite number.');
  return number;
};
const newNumber = (value: JsonValue): string => {
  const parsed = parseFixedNumberInput(value);
  if (parsed.kind !== 'valid') throw new TypeError('Invalid new numeric input.');
  return parsed.token;
};

function binding(opcode: string, argument: string, values?: readonly string[]): FixedInputBinding {
  return {argument, schemaBundle: fixedInputBundle(opcode, argument),
    control: values ? {kind: 'enum', choices: values.map(value => ({value}))} : {kind: 'number'},
    read(value) {
      if (!values) return existingNumber(value);
      if (typeof value !== 'string') throw new TypeError('Expected a string.');
      return projectEnum(opcode, argument, value);
    },
    encode(value) {
      if (!values) return newNumber(value);
      if (typeof value !== 'string' || !values.includes(value)) throw new TypeError('Invalid selection.');
      return value;
    },
    validateCandidate(value) {
      try {
        if (!values) existingNumber(value);
        else if (typeof value !== 'string' || !values.includes(value)) throw new TypeError('Invalid selection.');
        return [];
      } catch {return [{message: 'Invalid fixed input.'}];}
    }};
}

function projectEnum(_opcode: string, _argument: string, value: string): string {return value.trim().toUpperCase();}

export const fixedInputEditors: readonly FixedInputEditorOptions[] = [
  {apiVersion: 1, extensionId: 'kubohiroyaqrdisplay', editorId: 'fixed-showQrCode', opcodes: ['kubohiroyaqrdisplay_showQrCode'],
    contractId: 'turbowarp-qr-display/showQrCode', contractRevision: '1',
    validationContext: () => ({consumerId: 'turbowarp-qr-display', nowMs: 0, settings: null}),
    bindings: [binding('showQrCode', 'LEVEL', ["L", "M", "Q", "H"])]},
  {apiVersion: 1, extensionId: 'kubohiroyaqrdisplay', editorId: 'fixed-showQrCodeWithin', opcodes: ['kubohiroyaqrdisplay_showQrCodeWithin'],
    contractId: 'turbowarp-qr-display/showQrCodeWithin', contractRevision: '1',
    validationContext: () => ({consumerId: 'turbowarp-qr-display', nowMs: 0, settings: null}),
    bindings: [binding('showQrCodeWithin', 'LEVEL', ["L", "M", "Q", "H"]), binding('showQrCodeWithin', 'SIZE')]},
];

export const fixedInputRegistration = (scratch: unknown) => createFixedInputRegistration(scratch, () => fixedInputEditors);
