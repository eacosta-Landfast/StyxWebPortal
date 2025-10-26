import client from './client'

const REGISTER_PATH = '/usuario/register'

export async function registerUser(payload) {
    // payload is expected to include fields required by the API
    const resp = await client.post(REGISTER_PATH, payload)
    return resp?.data
}

export default { registerUser }
