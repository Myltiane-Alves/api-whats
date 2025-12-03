class Messages {
    messages = {
        '0': '❌ Opção inválida. Digite "menu" para ver as opções novamente.',

        // Etapas de confirmação (usar com placeholders: %NAME%, %CPF_MASKED%, %EMAIL%, %LIMIT%)
        '1': 'O seu nome é %NAME%? Responda "Sim" ou "Não".',
        '2': 'Os três últimos dígitos do seu CPF são %CPF_MASKED%? Responda "Sim" ou "Não".',
        '4': 'Seu e-mail é %EMAIL%? Responda "Sim" ou "Não".',

        // Cartão aprovado (3 é a opção do menu original para cartão)
        '3': 'Pronto — um cartão de crédito foi aprovado para você no valor de %LIMIT%.',

        // Menu principal (10 mantém o conteúdo original)
        '10': `👋 Olá! Seja bem-vindo ao atendimento automático:

            1️⃣ - Ver horário de atendimento
            2️⃣ - Falar com atendente
            3️⃣ - Cartão de crédito aprovado
            4️⃣ - Ver localização
            5️⃣ - Formas de pagamento
            6️⃣ - Trabalhe conosco

            Digite a opção desejada:`,

        // Perguntas auxiliares e respostas prontas
        'ask_handover': 'Deseja continuar o atendimento com um atendente ou encerrar? Responda "1" para atendente ou "2" para encerrar.',
        'transfering': 'Você será transferido para um atendente. Aguarde na fila, por favor.',
        'end_ok': 'Atendimento encerrado. Obrigado pelo contato!',
        'not_confirmed': 'Dado não confirmado. Encaminhando ao atendimento humano.',
        'bye': 'Atendimento finalizado. Caso precise, digite "menu" para reiniciar.'
    }

    // getMessage aceita um key (número ou string) e um objeto opcional de params para substituir placeholders
    getMessage(index = 0, params = {}) {
        let text = this.messages[index.toString()] ?? this.messages['0'];
        Object.keys(params).forEach(k => {
            const re = new RegExp(`%${k.toUpperCase()}%`, 'g');
            text = text.replace(re, params[k]);
        });
        return text;
    }
}

module.exports = new Messages();