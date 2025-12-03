// main.js (exemplo integrado com messages.js)
// NÃO sobrescreva sem backup — este é só um exemplo de como organizar a lógica.

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Message = require('./messages');

const client = new Client({
  authStrategy: new LocalAuth()
});

client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.once('ready', () => console.log('Bot está pronto!'));

// Substitua as chaves pelos chatIds reais (ex: '+5511999999999@c.us')
const profiles = {
  // Exemplos — troque pelas chaves reais
  '+5511999999999@c.us': { name: 'Roberval', cpf: '062.127.070-90', email: 'roberval@example.com', limit: 1000 },
  '+5511988888888@c.us': { name: 'Adailton', cpf: '958.772.590-59', email: 'adailton@example.com', limit: 2500 },
  '+5511977777777@c.us': { name: 'Chagas',   cpf: '206.959.430-06', email: 'chagas@example.com',   limit: 1500 }
};

// Estado por chatId
const sessions = {};

// Helpers
function maskCpfShort(cpf) {
  const digits = String(cpf).replace(/\D/g, '');
  const last3 = digits.slice(-3);
  return '***-' + last3;
}

function formatCurrencyBRL(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function isYes(text) {
  if (!text) return false;
  return /^s(?:im)?$/i.test(text.trim());
}

function isNo(text) {
  if (!text) return false;
  return /^n(?:ão|ao)?$/i.test(text.trim());
}

client.on('message', async (msg) => {
  const chatId = msg.from;
  const raw = msg.body || '';
  const body = raw.trim().toLowerCase();

  // Inicializa sessão se necessário
  if (!sessions[chatId]) {
    sessions[chatId] = { step: 'MENU' };
  }

  const session = sessions[chatId];

  // Comando menu força voltar ao menu principal
  if (body === 'menu') {
    sessions[chatId] = { step: 'MENU' };
    await client.sendMessage(chatId, Message.getMessage('menu'));
    return;
  }

  // Se estiver no menu, avalia opção
  if (session.step === 'MENU') {
    if (body === '3') {
      // Inicia fluxo de confirmação do cartão/aprovação
      // Tenta obter perfil pelo chatId; se não houver, envia mensagem solicitando contato humano
      const profile = profiles[chatId];
      if (!profile) {
        await client.sendMessage(chatId, 'Não encontrei seu cadastro. Por favor, aguarde um atendente.');
        session.step = 'END';
        return;
      }
      // guarda perfil na sessão
      session.profile = profile;
      session.step = 'CONFIRM_NAME';
      await client.sendMessage(chatId, Message.getMessage('welcome_confirm'));
      await client.sendMessage(chatId, Message.getMessage('confirm_name', { name: profile.name }));
      return;
    }

    // outras opções do menu (1,2,4,...) seguem lógica já existente
    // ex.: se escolher '2' encaminhar para atendente diretamente
    if (body === '2') {
      await client.sendMessage(chatId, 'Você será transferido para um atendente. Aguarde, por favor.');
      session.step = 'END';
      return;
    }

    // opção inválida no menu
    await client.sendMessage(chatId, Message.getMessage('invalid'));
    return;
  }

  // Fluxo de confirmação: o usuário só responde 'sim' ou 'não'
  switch (session.step) {
    case 'CONFIRM_NAME':
      if (isYes(body)) {
        session.step = 'CONFIRM_CPF';
        const masked = maskCpfShort(session.profile.cpf);
        await client.sendMessage(chatId, Message.getMessage('confirm_cpf', { cpf_masked: masked }));
      } else if (isNo(body)) {
        session.step = 'END';
        await client.sendMessage(chatId, Message.getMessage('not_confirmed'));
      } else {
        await client.sendMessage(chatId, Message.getMessage('confirm_name', { name: session.profile.name }));
      }
      break;

    case 'CONFIRM_CPF':
      if (isYes(body)) {
        session.step = 'CONFIRM_EMAIL';
        await client.sendMessage(chatId, Message.getMessage('confirm_email', { email: session.profile.email }));
      } else if (isNo(body)) {
        session.step = 'END';
        await client.sendMessage(chatId, Message.getMessage('not_confirmed'));
      } else {
        const maskedAgain = maskCpfShort(session.profile.cpf);
        await client.sendMessage(chatId, Message.getMessage('confirm_cpf', { cpf_masked: maskedAgain }));
      }
      break;

    case 'CONFIRM_EMAIL':
      if (isYes(body)) {
        session.step = 'SHOW_LIMIT';
        const limitTxt = formatCurrencyBRL(session.profile.limit);
        await client.sendMessage(chatId, Message.getMessage('card_approved', { limit: limitTxt }));
        session.step = 'ASK_HANDOVER';
        await client.sendMessage(chatId, Message.getMessage('ask_handover'));
      } else if (isNo(body)) {
        session.step = 'END';
        await client.sendMessage(chatId, Message.getMessage('not_confirmed'));
      } else {
        await client.sendMessage(chatId, Message.getMessage('confirm_email', { email: session.profile.email }));
      }
      break;

    case 'ASK_HANDOVER':
      if (body === '1') {
        session.step = 'END';
        await client.sendMessage(chatId, Message.getMessage('transfering'));
      } else if (body === '2') {
        session.step = 'END';
        await client.sendMessage(chatId, Message.getMessage('end_ok'));
      } else {
        await client.sendMessage(chatId, Message.getMessage('ask_handover'));
      }
      break;

    case 'END':
    default:
      // quando terminar, mantém no menu ou responde instrução
      await client.sendMessage(chatId, Message.getMessage('bye'));
      sessions[chatId] = { step: 'MENU' };
      break;
  }
});

client.initialize();