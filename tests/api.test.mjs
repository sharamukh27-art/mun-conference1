// Checks the running site's API. Use a test database: it adds registrations, then deletes them.
//   TEST_URL=http://localhost:3000 ADMIN_PASSWORD=... yarn test
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

const URL_ = process.env.TEST_URL ?? 'http://localhost:3000'
const PASSWORD = process.env.ADMIN_PASSWORD
const stamp = Date.now()
const person = {
  name: 'Test Delegate', email: `test-${stamp}@example.com`, phone: '+91 98765 43210', city: 'Kolkata',
  college: 'Test College', course: 'History', year: '2', experience: 'none', committee1: 'unep', country: 'Kenya',
}
let cookie = ''
let id = ''

const call = async (path, { method = 'GET', json, signedIn } = {}) => {
  const response = await fetch(URL_ + path, {
    method, body: json && JSON.stringify(json),
    headers: { ...(json && { 'Content-Type': 'application/json' }), ...(signedIn && { cookie }) },
  })
  return { status: response.status, headers: response.headers, body: await response.json() }
}

before(() => assert.ok(PASSWORD, 'Set ADMIN_PASSWORD to the password the server is using'))
after(async () => { if (id) await call(`/api/registrations?id=${id}`, { method: 'DELETE', signedIn: true }) })

test('strangers cannot read, change or delete registrations', async () => {
  for (const [method, json] of [['GET'], ['PUT', { id: 'x', status: 'approved' }], ['DELETE']]) {
    assert.equal((await call('/api/registrations?id=x', { method, json })).status, 401, method)
  }
})

test('incomplete and invalid registrations are refused, naming the field', async () => {
  const bad = { email: 'nope', name: '', committee1: 'unknown', country: 'Atlantis', linkedin: 'javascript:alert(1)' }
  for (const [field, value] of Object.entries(bad)) {
    const { status, body } = await call('/api/registrations', { method: 'POST', json: { ...person, [field]: value } })
    assert.equal(status, 400, field)
    assert.equal(body.field, field)
  }
})

test('a registration is saved as pending, whatever the sender claims', async () => {
  const { status, body } = await call('/api/registrations', { method: 'POST', json: { ...person, status: 'approved' } })
  assert.equal(status, 201)
  assert.equal(body.registration.status, 'pending')
  id = body.registration.id
})

test('the same email cannot register twice, in any letter case', async () => {
  const { status, body } = await call('/api/registrations', { method: 'POST', json: { ...person, email: person.email.toUpperCase() } })
  assert.equal(status, 409)
  assert.equal(body.field, 'email')
})

test('public availability holds countries only, never personal details', async () => {
  const { status, body } = await call('/api/availability')
  assert.equal(status, 200)
  assert.ok(body.committees.unep.countries.includes('Kenya'))
  assert.doesNotMatch(JSON.stringify(body), /example\.com|Test Delegate|98765/)
})

test('the wrong password is refused', async () => {
  assert.equal((await call('/api/session', { method: 'POST', json: { password: 'definitely-wrong' } })).status, 401)
})

test('an organiser can sign in, review and delete', async () => {
  const login = await call('/api/session', { method: 'POST', json: { password: PASSWORD } })
  assert.equal(login.status, 200)
  const header = login.headers.get('set-cookie')
  assert.match(header, /HttpOnly/i)
  assert.match(header, /SameSite=strict/i)
  cookie = header.split(';')[0]

  const list = await call('/api/registrations', { signedIn: true })
  assert.equal(list.status, 200)
  assert.equal(list.body.registrations.find((r) => r.id === id).email, person.email)

  assert.equal((await call('/api/registrations', { method: 'PUT', json: { id, status: 'maybe' }, signedIn: true })).status, 400)
  assert.equal((await call('/api/registrations', { method: 'PUT', json: { id, status: 'approved' }, signedIn: true })).status, 200)
  const again = await call('/api/registrations', { signedIn: true })
  assert.equal(again.body.registrations.find((r) => r.id === id).status, 'approved')

  assert.equal((await call(`/api/registrations?id=${id}`, { method: 'DELETE', signedIn: true })).status, 200)
  assert.equal((await call(`/api/registrations?id=${id}`, { method: 'DELETE', signedIn: true })).status, 404)
  id = ''
})

test('a forged session is refused', async () => {
  const [name, value] = cookie.split('=')
  cookie = `${name}=9${value.slice(1)}`
  assert.equal((await call('/api/registrations', { signedIn: true })).status, 401)
})
