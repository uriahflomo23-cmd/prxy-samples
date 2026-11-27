/*
 * submitLead(data): sends the free sample site request.
 *
 * NOT CONNECTED YET. It always fails on purpose, so the page never pretends a
 * request was sent. The form then shows "Call or text us at (763) 501-5582".
 *
 * To wire it up later, replace the body with a real request, for example:
 *   return fetch('https://YOUR-ENDPOINT', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(data)
 *   }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
 *
 * data = { businessName, name, phone, email, trade, currentWebsite }
 */
function submitLead(data) {
  return Promise.reject(new Error('Lead form is not connected to a backend yet.'));
}
