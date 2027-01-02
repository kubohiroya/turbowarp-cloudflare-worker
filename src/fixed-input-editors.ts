import {createFixedInputRegistration, fixedChoiceBinding} from '@kubohiroya/turbowarp-extension-data-editor';
import type {FixedInputBinding, FixedInputEditorOptions} from '@kubohiroya/turbowarp-extension-data-editor';
import {fixedInputBundle} from './fixed-input-schema.js';

const extensionId = 'kubohiroyacloudflareworker';
const repository = 'turbowarp-cloudflare-worker';
const choice = (opcode: string, argument: string, values: readonly string[], normalize: (value: string) => string): FixedInputBinding =>
  fixedChoiceBinding({argument, schemaBundle: fixedInputBundle(opcode, argument), choices: values.map(value => ({value})), normalize});
const editor = (opcode: string, bindings: readonly FixedInputBinding[]): FixedInputEditorOptions => ({
  apiVersion: 1, extensionId, editorId: `${opcode}-fixed-inputs`, opcodes: [`${extensionId}_${opcode}`],
  contractId: `${repository}/${opcode}`, contractRevision: 'fixed-inputs-v1', bindings,
  validationContext: () => ({consumerId: repository, nowMs: 0, settings: null})
});
const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];
const method = (value: string) => value.trim().toUpperCase();

export const fixedInputEditors: readonly FixedInputEditorOptions[] = [
  editor('createHandlerIr', [choice('createHandlerIr', 'METHOD', methods, method)]),
  editor('createProtectedRouteIr', [
    choice('createProtectedRouteIr', 'METHOD', [...methods, '*'], method),
    choice('createProtectedRouteIr', 'ON_UNAUTHENTICATED', ['redirect-login', 'json-401', 'forbid-403'], value => value.trim())
  ]),
  editor('createBearerRouteIr', [choice('createBearerRouteIr', 'METHOD', [...methods, '*'], method)]),
  editor('createBearerRoleRouteIr', [choice('createBearerRoleRouteIr', 'METHOD', [...methods, '*'], method)]),
  editor('createBearerScopeRouteIr', [choice('createBearerScopeRouteIr', 'METHOD', [...methods, '*'], method)])
];

export const fixedInputRegistration = (scratch: unknown) => createFixedInputRegistration(scratch, () => fixedInputEditors);
