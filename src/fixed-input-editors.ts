import {createFixedInputRegistration, fixedChoiceBinding, fixedNumberBinding} from '@kubohiroya/turbowarp-extension-data-editor';
import type {FixedInputBinding, FixedInputEditorOptions} from '@kubohiroya/turbowarp-extension-data-editor';
import {fixedInputBundle} from './fixed-input-schema.js';

const binding = (opcode: string, argument: string, values?: readonly string[]): FixedInputBinding => {
  const schemaBundle = fixedInputBundle(opcode, argument);
  return values
    ? fixedChoiceBinding({argument, schemaBundle, choices: values.map(value => ({value})), normalize: value => value.trim().toUpperCase()})
    : fixedNumberBinding({argument, schemaBundle});
};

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
