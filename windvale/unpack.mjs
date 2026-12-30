import {readFileSync,writeFileSync} from 'node:fs'
import {pbkdf2Sync,createDecipheriv} from 'node:crypto'
const pin=readFileSync(0,'utf8').trim()
const data=readFileSync(new URL('valley.bin',import.meta.url))
const key=pbkdf2Sync(pin,data.subarray(0,16),600000,32,'sha256')
const dec=createDecipheriv('aes-256-gcm',key,data.subarray(16,28))
dec.setAuthTag(data.subarray(-16))
writeFileSync(process.argv[2],Buffer.concat([dec.update(data.subarray(28,-16)),dec.final()]),{flag:'wx',mode:0o600})
