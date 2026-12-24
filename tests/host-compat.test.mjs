// Cross-version host compatibility: newer DSH releases expect a Typert-bound
// FileReferenceService, older ones only need a plain {list} provider. The
// provider must also keep working if the optional host package is absent.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import semver from 'semver';
import { fileReferenceProvider } from '../index.js';

const calls=[];
const signal=new AbortController().signal;
const complete=async(agent,query,sig)=>{calls.push([agent,query,sig]);return [{path:'/a',kind:'file'}];};

// Modern host (0.3.0-rc.2+): subclass the host base and keep the decorated
// remoteList method that Typert advertises as fileReferences/list.
class ModernBase { remoteList(agent,query,sig){return this.list(agent,query,sig);} }
const Modern=fileReferenceProvider(complete,ModernBase);
assert.equal(typeof Modern,'function');
assert.equal(typeof Modern.prototype.list,'function');
assert.deepEqual(await new Modern().remoteList('agent','@',signal),[{path:'/a',kind:'file'}]);
assert.deepEqual(calls.at(-1),['agent','@',signal]);

// Legacy host (0.2.x): the base class has no remoteList, so use the plain
// provider object that the old fileReferences seam accepted.
class LegacyBase {}
const legacy=fileReferenceProvider(complete,LegacyBase);
assert.equal(typeof legacy,'object');
assert.equal(typeof legacy.list,'function');
assert.deepEqual(await legacy.list('agent','old',signal),[{path:'/a',kind:'file'}]);
// No host package at all must not break plugin loading.
assert.equal(typeof fileReferenceProvider(complete,null).list,'function');
assert.equal(typeof fileReferenceProvider(complete,undefined).list,'function');

// Manifest: declare a broad engines.dsh range instead of pinning one rc build.
// The DSH compatibility checker ignores peerDependencies when engines.dsh is
// present, so future releases inside this range load without an exemption.
const pkg=JSON.parse(await fs.readFile(new URL('../package.json',import.meta.url),'utf8'));
assert.ok(pkg.engines?.dsh,'engines.dsh must be declared');
for(const version of ['0.2.2-rc.2','0.2.2-rc.5','0.3.0-rc.2','0.3.0-rc.3','0.3.0-rc.4','0.3.0-rc.5','0.4.0-alpha.1'])
  assert.ok(semver.satisfies(version,pkg.engines.dsh,{includePrerelease:true}),version+' must be accepted');
assert.equal(pkg.peerDependencies?.['@deepseek-ai/dsh-file-reference'],pkg.engines.dsh,'peer range stays aligned with the supported host range');
assert.equal(pkg.peerDependenciesMeta?.['@deepseek-ai/dsh-file-reference']?.optional,true);
assert.ok(!String(pkg.dependencies?.['@deepseek-ai/dsh-native-command']).includes('workspace:'),'runtime dependency must be a published version');
console.log('PASS: host compatibility — Typert service for newer DSH, plain provider fallback for older or absent package, broad engines.dsh range');
