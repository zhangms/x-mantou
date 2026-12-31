export type Region = '国内' | '海外';

export type Agent = {
  name: string;
  src: string;
  region: Region;
  company: string;
  summary: string;
};

export const AGENTS: Agent[] = [
  {
    name: 'Muse',
    src: './icons/muse.webp',
    region: '海外',
    company: 'Meta',
    summary: '面向生活的个人助理，可处理财务、健康、购物等日常事务。',
  },
  {
    name: '小豆',
    src: './icons/xiaodou.webp',
    region: '国内',
    company: '字节跳动 · 豆包',
    summary: '豆包旗下个人助理，支持主动提醒、内容推荐和事务跟进。',
  },
  {
    name: '小美',
    src: './icons/xiaomei.webp',
    region: '国内',
    company: '美团',
    summary: '结合本地生活服务与履约网络，处理饮食、采买和出行安排。',
  },
  {
    name: '微信小微',
    src: './icons/xiaowei.webp',
    region: '国内',
    company: '腾讯 · 微信',
    summary: '微信内置 AI 助手，可调用小程序和原生能力替用户办事。',
  },
  {
    name: '小元',
    src: './icons/xiaoyuan.webp',
    region: '国内',
    company: '腾讯 · 元宝',
    summary: '元宝团队的个人助手，主打主动关心与主动解决问题。',
  },
  {
    name: 'Grok Bot',
    src: './icons/grokbot.webp',
    region: '海外',
    company: 'xAI',
    summary: '带持久云端电脑的 AI 队友，可在后台持续推进工作任务。',
  },
  {
    name: '千问 Go',
    src: './icons/qianwengo.webp',
    region: '国内',
    company: '阿里 · 千问',
    summary: '内嵌于千问 App，可查订单、比方案、找客服并推进事务。',
  },
  {
    name: '灵光 2.0',
    src: './icons/lingguang.webp',
    region: '国内',
    company: '蚂蚁',
    summary: '强调“能管事”的个人助理，支持日程安排与事项跟进。',
  },
  {
    name: 'OpenAI dots',
    src: './icons/openaidots.webp',
    region: '海外',
    company: 'OpenAI · ChatGPT',
    summary: 'ChatGPT 中的主动式个人助理，了解偏好并协助完成任务。',
  },
  {
    name: 'Gemini Tasks',
    src: './icons/geminitasks.webp',
    region: '海外',
    company: 'Google · Gemini',
    summary: '结合 Gmail、日历等 Google 应用执行个人任务的助理。',
  },
];
