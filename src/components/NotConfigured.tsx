import Callout from './Callout';
import { SITE } from '../lib/config';

export default function NotConfigured() {
  return (
    <Callout tone="warning">
      <p>
        <strong>Accounts are not available right now.</strong>
      </p>
      <p>
        This page could not reach the {SITE.appName} account service. If you were trying
        to delete your account or your data, email{' '}
        <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> from the address
        you signed up with and it will be handled manually.
      </p>
    </Callout>
  );
}
