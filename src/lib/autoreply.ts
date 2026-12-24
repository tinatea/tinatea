export type AutoReplyLang = 'zh-Hant' | 'ja';

export interface AutoReplyInput {
  lang: AutoReplyLang;
  name: string;
  inquiryType: string;
  message: string;
}

export interface AutoReplyEmail {
  subject: string;
  body: string;
}

const JA_TEMPLATE = `{{name}} 様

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

const ZH_TEMPLATE = `{{name}} 你好：

謝謝你來信。我們已收到以下諮詢內容。

--------------------------------------------------
■ 合作方式：{{inquiry_type}}
■ 需求簡述：
{{message}}
--------------------------------------------------

我們會在一個工作天（24 小時）內回覆。請稍候片刻。

※ 這封信由系統自動寄出。`;

export function buildAutoReply(input: AutoReplyInput): AutoReplyEmail {
  const isJa = input.lang === 'ja';
  const template = isJa ? JA_TEMPLATE : ZH_TEMPLATE;
  const body = template
    .replaceAll('{{name}}', input.name)
    .replaceAll('{{inquiry_type}}', input.inquiryType)
    .replaceAll('{{message}}', input.message);

  return {
    subject: isJa
      ? '【自動返信】お問い合わせありがとうございます'
      : '【自動回覆】已收到你的來信',
    body,
  };
}
