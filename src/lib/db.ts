import { createClient } from '@libsql/client'

// ⚠️ REEMPLAZA con tus credenciales de Turso
// 1. Crea una DB en https://turso.tech/app
// 2. Copia la URL y el token
// 3. Pega aquí
const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'libsql://pillotaxi-ciberpc8.aws-us-east-1.turso.io',
  authToken: process.env.TURSO_AUTH_TOKEN || 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODAwMTUwMDYsImlkIjoiMDE5ZTcxMjItNzcwMS03YTM2LWI5MzEtYWNiODMxNWY0NDE1IiwicmlkIjoiMTM4MmQwZTYtMzMyMS00ZWEwLTlmODAtNmFiNzllYWFmZDU0In0.H8strUco-7lK-FB7AhYlNADNAjccE_hVaWWSZ5GFWvIcwofYx_eOV9DDgOisbP9FQb8q0JITiyqvN_T9L1ieDQ',
})

export default db
