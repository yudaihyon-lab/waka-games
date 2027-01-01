import {readFileSync,writeFileSync} from 'node:fs'
import {randomBytes,pbkdf2Sync,createCipheriv} from 'node:crypto'
const pin=readFileSync(0,'utf8').trim()
if(!/^[a-f0-9]{64}$/.test(pin))throw Error('build key required')
const salt=randomBytes(16),iv=randomBytes(12)
const enc=createCipheriv('aes-256-gcm',pbkdf2Sync(pin,salt,600000,32,'sha256'),iv)
const data=enc.update(readFileSync(process.argv[2]))
writeFileSync(new URL('valley.bin',import.meta.url),Buffer.concat([salt,iv,data,enc.final(),enc.getAuthTag()]))
