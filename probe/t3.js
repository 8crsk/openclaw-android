// t2.js: node t2.js 100 quiet|load  -> prints {N, load, ok, hung, ms}; hang = frozen process
const cp=require('child_process'),fs=require('fs'),crypto=require('crypto');
const N=+process.argv[2]||100,LOAD=process.argv[3]==='load';let busy=true;
if(LOAD)(function churn(){if(!busy)return;fs.readFile(process.execPath,()=>{});crypto.pbkdf2('x','y',2000,32,'sha256',()=>{});setImmediate(churn);})();
let ok=0,bad=0,hung=0,i=0;const t0=Date.now();
function next(){if(i++>=N){busy=false;console.log(JSON.stringify({N,load:LOAD,ok,bad,hung,ms:Date.now()-t0}));process.exit(0);}
const c=cp.spawn('/system/bin/sh',['-c','echo x'],{env:process.env});let done=false,out='';c.stdout.on('data',d=>out+=d);
const t=setTimeout(()=>{if(!done){done=true;hung++;try{c.kill('SIGKILL')}catch(e){}next();}},5000);
c.on('close',(code,sig)=>{if(!done){done=true;clearTimeout(t);if(code===0&&out.trim()==='x')ok++;else bad++;next();}});}
next();
