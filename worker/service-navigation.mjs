// Shared links only; preview policies do not enable sales or imply legal approval.
export const serviceNavigationHTML='<nav class="service-policy-nav" aria-label="Service information"><a href="/offer.html">Access and coverage</a> · <a href="/terms.html">Terms</a> · <a href="/privacy.html">Privacy</a> · <a href="/refunds.html">Refunds</a> · <a href="/support.html">Support</a></nav>';
export function withServiceNavigationHTML(html) {
  if(html.includes('aria-label="Service information"'))return html;
  return html.replace('</body>','<footer class="service-policy-footer">'+serviceNavigationHTML+'</footer></body>');
}
