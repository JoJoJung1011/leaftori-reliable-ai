import { test } from "node:test";
import assert from "node:assert/strict";
import { createOptionalCheck } from "../src/services/optionalCheck";
import { validateLocalModelTensors } from "../src/services/localModelInput";

test("a hanging optional model returns fallback and cannot block the primary request",async()=>{
 const run=createOptionalCheck(async()=>new Promise<string[]>(()=>{}),()=>[],10);
 const result=await run("photo-one");
 assert.deepEqual(result,[]);
 assert.deepEqual(await run("photo-two"),[]);
});
test("timed-out photo work is not overlapped or reused for a different photo",async()=>{
 let complete!: (v:string[])=>void;let calls=0;
 const run=createOptionalCheck(async(photo:string)=>{calls++;return await new Promise<string[]>(resolve=>{complete=resolve;});},()=>[],10);
 assert.deepEqual(await run("old-photo"),[]);
 assert.deepEqual(await run("new-photo"),[]);assert.equal(calls,1);
 complete(["old-result"]);await new Promise(resolve=>setImmediate(resolve));
 const next=run("new-photo");await new Promise(resolve=>setImmediate(resolve));
 complete(["new-result"]);assert.deepEqual(await next,["new-result"]);assert.equal(calls,2);
});
test("optional failures and rejected model loads can recover on the next attempt",async()=>{
 let calls=0;const run=createOptionalCheck(async()=>{if (++calls===1) throw new Error("load failed");return ["Monstera deliciosa"];},()=>[],100);
 assert.deepEqual(await run(null),[]);assert.deepEqual(await run(null),["Monstera deliciosa"]);
});
test("classifier rejects incompatible tensor types, shapes and label counts",()=>{
 const model={inputs:[{dataType:"uint8",shape:[1,224,224,3]}],outputs:[{dataType:"uint8",shape:[1,2102]}]};
 assert.doesNotThrow(()=>validateLocalModelTensors(model,2102));
 for (const bad of [{...model,inputs:[{dataType:"float32",shape:[1,224,224,3]}]},{...model,outputs:[{dataType:"float32",shape:[1,2102]}]},{...model,outputs:[{dataType:"uint8",shape:[1,2101]}]},{...model,inputs:[{dataType:"uint8",shape:[1,224,224,4]}]}]) assert.throws(()=>validateLocalModelTensors(bad,2102));
});
