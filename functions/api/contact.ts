interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

interface ContactPayload {
  lang?: string;
  name?: string;
  furigana?: string;
  company?: string;
  email?: string;
  inquiry?: string;
  inquiryLabel?: string;
  message?: string;
  website?: string;
  turnstile?: string;
}

interface AutoReplyEmail {
  subject: string;
  body: string;
}

const JA_AUTO_REPLY_SUBJECT = '【自動返信】お問い合わせありがとうございます';
const JA_AUTO_REPLY_BODY = `{{name}} 様

このたびはお問い合わせいただき、誠にありがとうございます。
以下の内容にてご相談を承りました。

--------------------------------------------------
■ ご相談内容：{{inquiry_type}}
■ メッセージ：
{{message}}
--------------------------------------------------

内容を確認のうえ、通常1営業日（24時間）以内に担当者よりご返信いたします。
今しばらくお待ちくださいますようお願い申し上げます。

※本メールはシステムより自動送信されています。`;

const ZH_AUTO_REPLY_SUBJECT = '【自動回覆】已收到你的來信';
const ZH_AUTO_REPLY_BODY = `{{name}} 你好：

謝謝你來信。我們已收到以下諮詢內容。

--------------------------------------------------
■ 合作方式：{{inquiry_type}}
■ 需求簡述：
{{message}}
--------------------------------------------------

我們會在一個工作天（24 小時）內回覆。請稍候片刻。

※ 這封信由系統自動寄出。`;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function isJa(lang: string | undefined): boolean {
  return lang === 'ja';
}

function buildAutoReply(payload: Required<Pick<ContactPayload, 'name' | 'message'>> & ContactPayload): AutoReplyEmail {
  const inquiryType = payload.inquiryLabel || payload.inquiry || '';
  const template = isJa(payload.lang) ? JA_AUTO_REPLY_BODY : ZH_AUTO_REPLY_BODY;
  return {
    subject: isJa(payload.lang) ? JA_AUTO_REPLY_SUBJECT : ZH_AUTO_REPLY_SUBJECT,
    body: template
      .replaceAll('{{name}}', payload.name)
      .replaceAll('{{inquiry_type}}', inquiryType)
      .replaceAll('{{message}}', payload.message),
  };
}

function validate(payload: ContactPayload): string | null {
  if (!payload.name?.trim()) return 'Missing name';
  if (isJa(payload.lang)) {
    const furigana = payload.furigana?.trim() ?? '';
    if (!furigana) return 'Missing furigana';
    if (!/^[\u30A0-\u30FF\u3000 ]+$/.test(furigana)) return 'Invalid furigana';
  }
  if (!payload.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
    return 'Invalid email';
  }
  if (!payload.inquiry?.trim()) return 'Missing inquiry';
  if (!payload.message?.trim()) return 'Missing message';
  return null;
}

async function verifyTurnstile(secret: string, token: string, ip: string | null): Promise<boolean> {
  const body = new URLSearchParams();
  body.set('secret', secret);
  body.set('response', token);
  if (ip) body.set('remoteip', ip);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const result = (await response.json()) as { success?: boolean };
  return Boolean(result.success);
}

async function sendResendEmail(
  apiKey: string,
  message: {
    from: string;
    to: string[];
    subject: string;
    text: string;
    reply_to?: string;
  },
): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend error ${response.status}: ${detail}`);
  }
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }

  if (payload.website?.trim()) {
    return json({ ok: true, preview: true });
  }

  const validationError = validate(payload);
  if (validationError) {
    return json({ ok: false, error: validationError }, 400);
  }

  const name = payload.name!.trim();
  const email = payload.email!.trim();
  const message = payload.message!.trim();
  const autoReply = buildAutoReply({ ...payload, name, message });

  // Safe preview: never send mail unless a Resend key is configured.
  if (!env.RESEND_API_KEY) {
    return json({ ok: true, preview: true, autoReply });
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = payload.turnstile?.trim() ?? '';
    const ip = request.headers.get('CF-Connecting-IP');
    const passed = token ? await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip) : false;
    if (!passed) {
      return json({ ok: false, error: 'Turnstile verification failed' }, 400);
    }
  }

  const to = env.CONTACT_TO_EMAIL || 'hello@example.com';
  const from = env.CONTACT_FROM_EMAIL || 'Studio <noreply@example.com>';
  const inquiryType = payload.inquiryLabel || payload.inquiry || '';
  const langLabel = isJa(payload.lang) ? '日本語' : '繁體中文';

  const notification = [
    `Language: ${langLabel}`,
    `Name: ${name}`,
    payload.furigana ? `Furigana: ${payload.furigana.trim()}` : null,
    payload.company ? `Company: ${payload.company.trim()}` : null,
    `Email: ${email}`,
    `Inquiry: ${inquiryType}`,
    '',
    message,
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    await sendResendEmail(env.RESEND_API_KEY, {
      from,
      to: [to],
      subject: isJa(payload.lang) ? `【お問い合わせ】${name}` : `【新詢問】${name}`,
      text: notification,
      reply_to: email,
    });

    await sendResendEmail(env.RESEND_API_KEY, {
      from,
      to: [email],
      subject: autoReply.subject,
      text: autoReply.body,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Send failed';
    return json({ ok: false, error: detail }, 502);
  }

  return json({ ok: true, preview: false });
}

export async function onRequestGet(): Promise<Response> {
  return json({ ok: true, preview: true, hint: 'POST a contact payload to this endpoint.' });
}
