import {
  CloudflareEmailProvider,
  EmailManager,
  ResendProvider,
} from '@/extensions/email';
import { getAllConfigs } from '@/shared/models/config';
import type { Configs } from '@/shared/types/config';

/**
 * get email service with configs
 */
export function getEmailServiceWithConfigs(configs: Configs) {
  const emailManager = new EmailManager();

  // Cloudflare Email Service (via send_email binding) — default when enabled
  if (configs.cf_email_enabled === 'true' && configs.cf_sender_email) {
    emailManager.addProvider(
      new CloudflareEmailProvider({
        defaultFrom: configs.cf_sender_email,
      }),
      true
    );
  }

  if (configs.resend_api_key) {
    // Resend acts as default only when Cloudflare is not enabled
    const isDefault = emailManager.getProviderNames().length === 0;
    emailManager.addProvider(
      new ResendProvider({
        apiKey: configs.resend_api_key,
        defaultFrom: configs.resend_sender_email,
      }),
      isDefault
    );
  }

  return emailManager;
}

/**
 * global email service
 */
let emailService: EmailManager | null = null;

/**
 * get email service instance
 */
export async function getEmailService(
  configs?: Configs
): Promise<EmailManager> {
  if (!configs) {
    configs = await getAllConfigs();
  }
  emailService = getEmailServiceWithConfigs(configs);

  return emailService;
}
