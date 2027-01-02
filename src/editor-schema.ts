import {extensionSchemaBundle, sourceTextBinding} from '@kubohiroya/turbowarp-extension-data-editor/schema';
import type {SourceEditorOptions} from '@kubohiroya/turbowarp-extension-data-editor/schema';
import {extensionConfig} from './config.js';
import handler from '../schemas/handler-ir.schema.json' with {type: 'json'};
import worker from '../schemas/worker-ir.schema.json' with {type: 'json'};
import routes from '../schemas/protected-routes.schema.json' with {type: 'json'};
import auth from '../schemas/auth-ir.schema.json' with {type: 'json'};
import {parseWorkerIr} from './ir.js';
export const cloudflareSchemaBundles = {
 handler: extensionSchemaBundle({ownerId: 'turbowarp-http-server-cloudflare', contractId: 'handler-ir', document: handler, ownerSource: {path: 'src/ir.ts', symbol: 'parseWorkerIr'}}),
 worker: extensionSchemaBundle({ownerId: 'turbowarp-http-server-cloudflare', contractId: 'worker-ir', document: worker, ownerSource: {path: 'src/ir.ts', symbol: 'parseWorkerIr'}}),
 routes: extensionSchemaBundle({ownerId: 'turbowarp-http-server-cloudflare', contractId: 'protected-routes', document: routes, ownerSource: {path: 'src/ir.ts', symbol: 'parseWorkerIr'}}),
 auth: extensionSchemaBundle({ownerId: 'turbowarp-http-server-cloudflare', contractId: 'auth-ir', document: auth, ownerSource: {path: 'src/ir.ts', symbol: 'parseWorkerIr'}})
};
function handlersSource(source: string): void {
 const data: unknown = JSON.parse(source);
 parseWorkerIr({name: 'editor-validation', handlers: Array.isArray(data) ? data : [data]});
}
function routesSource(source: string): void {
 const data: unknown = JSON.parse(source);
 parseWorkerIr({name: 'editor-validation', auth: {mode: 'external-oauth-oidc', providers: [], protectedRoutes: Array.isArray(data) ? data : [data]}});
}
const methodHints = {'ui:enum': ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']};
const routeHints = {method: {'ui:enum': ['*', ...methodHints['ui:enum']]}};
const authHints = {protectedRoutes: {items: routeHints}};
const handlerHints = {method: methodHints, items: {method: methodHints}};
const handlerBinding = () => sourceTextBinding({argument: 'HANDLERS', schemaBundle: cloudflareSchemaBundles.handler, read: JSON.parse, check: handlersSource, uiSchema: handlerHints});
const authBinding = () => sourceTextBinding({argument: 'AUTH', schemaBundle: cloudflareSchemaBundles.auth, read: JSON.parse, check: source => parseWorkerIr({name: 'editor-validation', auth: JSON.parse(source)}), uiSchema: authHints});
const definitions = [
 {editorId: 'worker-handlers-source', opcodes: ['createWorkerIr'], bindings: [handlerBinding()]},
 {editorId: 'worker-ir-source', opcodes: ['generateFilesJson'], bindings: [sourceTextBinding({argument: 'IR', schemaBundle: cloudflareSchemaBundles.worker, read: JSON.parse, check: source => parseWorkerIr(JSON.parse(source)), uiSchema: {handlers: {items: {method: methodHints}}, auth: authHints}})]},
 {editorId: 'protected-routes-source', opcodes: ['createAuthIr'], bindings: [sourceTextBinding({argument: 'PROTECTED_ROUTES', schemaBundle: cloudflareSchemaBundles.routes, read: JSON.parse, check: routesSource, uiSchema: {...routeHints, items: routeHints}})]},
 {editorId: 'worker-with-auth-source', opcodes: ['createWorkerIrWithAuth'], bindings: [handlerBinding(), authBinding()]}
];

export const sourceEditorDefinitions: readonly SourceEditorOptions[] = definitions.map(({editorId, opcodes, bindings}) => ({
  apiVersion: 1, extensionId: extensionConfig.id, editorId, opcodes: opcodes.map(opcode => `${extensionConfig.id}_${opcode}`), bindings,
  validationContext: () => ({consumerId: extensionConfig.id, nowMs: Date.now(), settings: null})
}));
