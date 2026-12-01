/*
 * submitLead(data): sends the free sample site request to prxydesigns@gmail.com
 * through FormSubmit (formsubmit.co). The very first request triggers a one-time
 * "activate" email to that inbox; requests are delivered once it is confirmed.
 * On any failure the form shows "Call or text us at (763) 463-0767".
 *
 * data = { businessName, name, phone, email, trade, currentWebsite, frontDesk }
 */
function submitLead(data) {
  return fetch('https://formsubmit.co/ajax/prxydesigns@gmail.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      _subject: 'New sample site request: ' + (data.businessName || 'website form') + (data.frontDesk ? ' (+ AI Front Desk)' : ''),
      _template: 'table',
      _captcha: 'false',
      _replyto: data.email || '',
      'Business name': data.businessName || '',
      'Name': data.name || '',
      'Phone': data.phone || '',
      'Email': data.email || '',
      'What they do': data.trade || '',
      'Current website': data.currentWebsite || '',
      'Wants AI Front Desk info': data.frontDesk ? 'Yes' : 'No'
    })
  }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (j) {
    if (j && (j.success === false || j.success === 'false')) throw new Error(j.message || 'not sent');
    return j;
  });
}
