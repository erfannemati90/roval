import {createECDH,randomBytes,createHash} from 'node:crypto'
import {existsSync,writeFileSync} from 'node:fs'
if(existsSync('secrets.json')||existsSync('KEEP-PRIVATE.txt'))throw Error('Existing keys found. Do not overwrite. Use npm run publish-edge for updates.')
const app=randomBytes(32).toString('hex'),widget=randomBytes(32).toString('hex')
const pair=createECDH('prime256v1')
pair.generateKeys()
let privateKey=Buffer.from(pair.getPrivateKey().toString('hex').padStart(64,'0'),'hex').toString('base64url')
let publicKey=pair.getPublicKey().toString('base64url')
const auth=createHash('sha256').update('auth:'+app).digest('hex')
writeFileSync('secrets.json',JSON.stringify({REVAL_KEYS:JSON.stringify({auth,widget,privateKey,publicKey})}),{mode:0o600,flag:'wx'})
writeFileSync('KEEP-PRIVATE.txt','Reval: '+app+'\nScriptable: '+widget+'\n',{mode:0o600,flag:'wx'})
console.log('Private keys saved in KEEP-PRIVATE.txt. Do not upload this file.')
