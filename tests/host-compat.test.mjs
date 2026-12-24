// Cross-version host compatibility. Newer DSH releases discover file reference
// providers through Typert bindings + method descriptors; older releases only
// need list(). The provider must not import host-only packages at load time,
// because those packages are not resolvable from the plugin directory.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import semver from 'semver';
import { Context } from '@deepseek-ai/cordis';
import { remoteMethods } from '@deepseek-ai/dsh-typert-protocol';
import { MultiRootFileReferences } from '../index.js';

const calls=[];
const signal=new AbortController().signal;
const complete=async(agent,query,sig)=>{calls.push([agent,query,sig]);return [{path:'/a',kind:'file'}];};
const provider=new MultiRootFileReferences(complete);

// Legacy host (0.2.x) and local callers: plain list().
assert.deepEqual(await provider.list('agent','@',signal),[{path:'/a',kind:'file'}]);
assert.deepEqual(calls.at(-1),['agent','@',signal]);

// New host (0.3.0-rc.2+): the Typert v1 binding and method descriptor let the
// gateway discover fileReferences/list and call remoteList(agent, query, signal).
assert.equal(provider.typertRemote.service,provider);
assert.equal(provider.typertRemote.serviceKey,'fileReferences');
assert.equal(provider.typertRemote.namespace,'fileReferences');
assert.deepEqual(remoteMethods(provider),[{method:'remoteList',exportName:'list',invocation:{kind:'direct'}}]);
assert.deepEqual(await provider.remoteList('agent','@',signal),[{path:'/a',kind:'file'}]);
assert.deepEqual(calls.at(-1),['agent','@',signal]);

// Same discovery path the gateway uses: iterate service props, require a
// typertRemote namespace, and read the endpoint markers from the prototype.
const root=new Context();
root.provide('fileReferences',provider);
assert.equal(root.get('fileReferences'),provider);
assert.equal(root.reflect.props.fileReferences?.type,'service');
const claims=[];
for(const [key,definition] of Object.entries(root.reflect.props)){
  if(definition.type!=='service')continue;
  const receiver=root.get(key),binding=receiver?.typertRemote;
  if(!binding||typeof binding.namespace!=='string')continue;
  for(const marker of remoteMethods(receiver))claims.push(binding.namespace+'/'+(marker.exportName??marker.method));
}
assert.ok(claims.includes('fileReferences/list'));
// The binding is frozen and the descriptor is non-writable; neither is model input.
assert.ok(Object.isFrozen(provider.typertRemote));
const descriptor=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(provider),'@deepseek-ai/dsh-typert-protocol/remote-methods');
assert.equal(descriptor.writable,false);

// Manifest: a broad engines.dsh range avoids pinning one rc build. The DSH
// checker ignores peerDependencies when engines.dsh is present.
const pkg=JSON.parse(await fs.readFile(new URL('../package.json',import.meta.url),'utf8'));
assert.ok(pkg.engines?.dsh,'engines.dsh must be declared');
for(const version of ['0.2.2-rc.2','0.2.2-rc.5','0.3.0-rc.2','0.3.0-rc.3','0.3.0-rc.4','0.3.0-rc.5','0.4.0-alpha.1'])
  assert.ok(semver.satisfies(version,pkg.engines.dsh,{includePrerelease:true}),version+' must be accepted');
assert.equal(pkg.peerDependencies?.['@deepseek-ai/dsh-file-reference'],pkg.engines.dsh,'peer range stays aligned with the supported host range');
assert.equal(pkg.peerDependenciesMeta?.['@deepseek-ai/dsh-file-reference']?.optional,true);
console.log('PASS: host compatibility — self-contained Typert v1 provider for newer DSH, list() for older hosts, gateway discovery metadata, broad engines.dsh range');
