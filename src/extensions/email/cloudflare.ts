import { render } from '@react-email/components';
import { getCloudflareContext } from '@opennextjs/cloudflare';

import type {
  EmailConfigs,
  EmailMessage,
  EmailProvider,
  EmailSendResult,
} from '.';

/**
 * Cloudflare Email Sending binding interface (subset used here)
 * @docs https://developers.cloudflare.com/email-service/api/send-emails/workers-api/
 */
interface CloudflareSendEmailBinding {
  send(message: {
    to?: string | (string | { email: string; name: string })[];
    cc?: string | (string | { email: string; name: string })[];
    bcc?: string | (string | { email: string; name: string })[];
    from: string | { email: string; name: string };
    subject: string;
    html?: string;
    text?: string;
    replyTo?: string | { email: string; name: string };
    attachments?: {
      content: string | ArrayBuffer | ArrayBufferView;
      filename: string;
      type: string;
      disposition: 'attachment' | 'inline';
      contentId?: string;
    }[];
    headers?: { [key: string]: string };
  }): Promise<{ messageId: string }>;
}

/**
 * Cloudflare Email Service provider configs
 */
export interface CloudflareEmailConfigs extends EmailConfigs {
  defaultFrom: string;
}

/**
 * Cloudflare Email Service provider implementation
 *
 * Sends emails through the `send_email` binding (name: EMAIL) configured
 * in wrangler.toml. Requires the sender domain to be onboarded to
 * Cloudflare Email Service first.
 */
export class CloudflareEmailProvider implements EmailProvider {
  readonly name = 'cloudflare';
  configs: CloudflareEmailConfigs;

  constructor(configs: CloudflareEmailConfigs) {
    this.configs = configs;
  }

  private getBinding(): CloudflareSendEmailBinding | null {
    try {
      const { env } = getCloudflareContext();
      if (env && 'EMAIL' in env) {
        return (env as unknown as Record<string, CloudflareSendEmailBinding>)[
          'EMAIL'
        ];
      }
      return null;
    } catch {
      // getCloudflareContext throws when running outside Workers (e.g. local Node dev)
      return null;
    }
  }

  async sendEmail(email: EmailMessage): Promise<EmailSendResult> {
    const binding = this.getBinding();
    if (!binding) {
      return {
        success: false,
        error:
          'Cloudflare EMAIL binding not available (are you running on Workers? Is the send_email binding configured in wrangler.toml?)',
        provider: this.name,
      };
    }

    try {
      // Convert our format to Cloudflare Email Service format
      const message: Parameters<CloudflareSendEmailBinding['send']>[0] = {
        from: email.from || this.configs.defaultFrom,
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
      };

      if (email.cc) {
        message.cc = Array.isArray(email.cc) ? email.cc : [email.cc];
      }
      if (email.bcc) {
        message.bcc = Array.isArray(email.bcc) ? email.bcc : [email.bcc];
      }
      if (email.text) {
        message.text = email.text;
      }
      if (email.replyTo) {
        message.replyTo = email.replyTo;
      }
      if (email.headers) {
        message.headers = email.headers;
      }
      if (email.attachments) {
        message.attachments = email.attachments.map((att) => ({
          // Buffer is an ArrayBufferView (accepted as-is); string content is base64
          content: att.content as string | ArrayBuffer | ArrayBufferView,
          filename: att.filename,
          type: att.contentType || 'application/octet-stream',
          disposition: 'attachment' as const,
        }));
      }

      if (email.react) {
        const html = await render(email.react);
        message.html = html;
      } else if (email.html) {
        message.html = email.html;
      }

      const result = await binding.send(message);

      console.log('cloudflare email result', result);

      return {
        success: true,
        messageId: result.messageId,
        provider: this.name,
      };
    } catch (error) {
      // Email Service errors carry a `code` property, surface it for debugging
      const code =
        error instanceof Error && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      const detail = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: code ? `[${code}] ${detail}` : detail,
        provider: this.name,
      };
    }
  }
}

/**
 * Create Cloudflare email provider with configs
 */
export function createCloudflareEmailProvider(
  configs: CloudflareEmailConfigs
): CloudflareEmailProvider {
  return new CloudflareEmailProvider(configs);
}
