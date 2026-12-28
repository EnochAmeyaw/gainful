const assert=require('node:assert/strict');
const {matchedImageId}=require(process.argv[2]+'/imageMatching.js');
const {seed}=require(process.argv[2]+'/seed.js');
for(const e of seed.exercises) assert.equal(matchedImageId(e),e.id);
for(const [name,equipment,expected] of [['DB Curl','DB','e9'],['RDL','Barbell','e12'],['Push Ups','Body weight','e16'],['DB Bench Press','Dumbbells',undefined],['Bench press','Dumbbells',undefined],['Cable curl','Cable',undefined],['Single arm dumbbell curl','Dumbbells',undefined],['RDL','',undefined],['Unknown','Barbell',undefined]]) assert.equal(matchedImageId({id:'custom',name,equipment}),expected,name);
console.log('33 matching checks passed');
