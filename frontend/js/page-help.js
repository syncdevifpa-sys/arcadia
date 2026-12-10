/* Ajuda contextual: orientações curtas junto ao conteúdo, sem ocupar a barra superior. */
(function (root, factory) {
    const help = factory();
    if (typeof module === 'object' && module.exports) module.exports = help;
    else {
        root.Arcadia = root.Arcadia || {};
        root.Arcadia.pageHelp = help;
        const mount = () => help.mount(document);
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
        else mount();
        document.addEventListener('arcadia:page-loaded', mount);
    }
})(typeof window === 'undefined' ? {} : window, function () {
    'use strict';
    const commonIcons = [
        ['Editar', 'Abre os campos para alterar o item.', '<path d="m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5"/>'],
        ['Excluir', 'Pede confirmação antes de apagar.', '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'],
        ['Abrir link', 'Abre o destino indicado.', '<path d="M14 3h7v7M21 3 10 14M10 3H3v18h18v-7"/>'],
        ['Copiar link', 'Copia o endereço para compartilhar.', '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'],
        ['Fixar', 'Mantém a publicação em destaque.', '<path d="m16 3 5 5-4 2-3 5-3-3-5 3 3-5-3-3 5-3 2-4Z M9 15l-6 6"/>']
    ];
    const taskIcons = [
        ...commonIcons.slice(0, 1),
        ['Enviar tarefa ao Google', 'Abre o envio para o Google Agenda, o Google Tasks ou ambos, conforme sua escolha.', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-9 3 3 3-3 3m3-3H9"/>'],
        ['Arquivar', 'Retira a tarefa da lista ativa e mantém o registro em Arquivadas.', '<path d="M3 3h18v5H3z M5 8v13h14V8 M10 12h4"/>'],
        ['Restaurar', 'Traz uma tarefa arquivada de volta à lista ativa.', '<path d="M3 10a9 9 0 1 1 2 8 M3 4v6h6"/>'],
        ['Iniciar', 'Muda a tarefa para Em andamento.', '<path d="m8 5 11 7-11 7Z"/>'],
        ['Concluir', 'Marca a tarefa como concluída.', '<path d="m5 12 4 4L19 6"/>'],
        commonIcons[1]
    ];
    const [edit, remove, openLink, copy, pin] = commonIcons;
    const download = ['Baixar', 'Salva uma cópia do arquivo.', '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'];
    const palette = ['Paleta', 'Permite personalizar a cor do banner desta aba.', '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4 1 1 0 0 1 0-2h4a4 4 0 0 0 4-4c0-4-4-8-9-8Z"/><path d="M7 11h.01M9 7h.01M14 7h.01M17 10h.01"/>'];
    const iconsByPage = {
        'dashboard.html': [palette, openLink, [
            'Escolher calendário', 'Abre o seletor de calendário para o próximo compromisso e as próximas datas.',
            '<path d="M3 6h18v15H3zM7 3v6m10-6v6M3 11h18M8 16h8"/>'
        ]],
        'notices.html': [edit, remove, pin, ['Exportar CSV', 'Baixa uma planilha de publicações.', download[2]], palette],
        'notice.html': [edit, remove, copy, openLink],
        'projects.html': [edit, remove, pin, palette],
        'project.html': [edit, remove, copy, openLink],
        'calendar.html': [edit, remove, palette],
        'tasks.html': taskIcons,
        'documents.html': [openLink, download, edit, remove, copy, palette],
        'classes.html': [palette],
        'campus-map.html': [
            ['Ampliar', 'Aproxima a visualização do mapa.', '<path d="M5 12h14m-7-7v14"/>'],
            ['Reduzir', 'Afasta a visualização do mapa.', '<path d="M5 12h14"/>'],
            ['Compartilhar local', 'Permite compartilhar o link do local selecionado.', '<path d="M7 12l10-7m-10 7 10 7"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="4" r="2"/><circle cx="19" cy="20" r="2"/>']
        ],
        'people.html': [openLink, palette],
        'settings.html': [edit, remove],
        'admin.html': [edit, remove, openLink, download]
    };
    const headerIcons = [
        ['Menu de navegação', 'Abre ou recolhe o menu de páginas.', '<path d="M4 6h16M4 12h16M4 18h16"/>'],
        ['Notificações', 'Abre seus avisos e lembretes.', '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>']
    ];
    const topics = {
        'dashboard.html': [
            'Meu painel',
            'Consulte tarefas abertas, solicitações e próximas datas. Use os atalhos dos cartões para abrir a área correspondente.'
        ],
        'notices.html': [
            'Avisos e notícias',
            'Use a busca desta aba para encontrar publicações. Em Filtros, refine categoria, público e situação. Urgentes aparecem antes dos fixados; a ordem escolhida vale dentro de cada grupo. Cards, Tabela e Lista mostram os mesmos resultados. Situação agrupa as publicações pelo estado.'
        ],
        'notice.html': [
            'Publicação',
            'Confira o texto completo, a autoria e a data. Editar ou excluir aparece somente para quem tem autorização.'
        ],
        'projects.html': [
            'Projetos',
            'Busque por título, descrição ou responsável. Combine a busca com eixo e situação em Filtros. Ordenar por muda a ordem; projetos fixados aparecem primeiro. As opções de envio e inscrição dependem do projeto e da sua conta.'
        ],
        'project.html': [
            'Projeto',
            'Consulte a descrição e as informações do projeto. As ações dependem da sua conta e do estado do projeto.'
        ],
        'calendar.html': [
            'Calendário',
            'Escolha o dia para consultar seus eventos. Use Filtros para mudar as opções do calendário. Cores ajudam a distinguir categorias; os nomes também identificam cada tipo de evento.'
        ],
        'tasks.html': [
            'Tarefas',
            'Organize suas tarefas e confira os prazos. Tarefas não concluídas com prazo anterior a hoje aparecem como Atrasadas, inclusive na coluna de Situação. Busca, filtros e modos de visualização ajudam a encontrar o que precisa fazer. No celular, Filtros abre um quadro na parte superior; toque fora ou pressione Escape para fechar. Lembretes não confirmam entrega de e-mail. Enviar tarefas ao Google permite marcar até 25 itens e escolher Agenda, Tasks ou ambos. Você confere a conta antes de autorizar; não há sincronização automática.'
        ],
        'documents.html': [
            'Documentos',
            'A biblioteca reúne arquivos e links. Geral permite visitantes; Contas do Arcádia inclui campus e comunidade externa; Somente campus exige conta institucional; Privado fica só para o dono. Clique no cartão para ver a descrição completa. Solicitações acadêmicas ficam em uma área separada. Os limites e as instruções aparecem ao adicionar um documento.'
        ],
        'classes.html': [
            'Turmas',
            'Selecione uma turma e uma disciplina para consultar conteúdos e horários. O acesso depende do seu vínculo. O ? nos horários explica os controles da grade. Em Atividades, Criar tarefa pessoal abre um formulário com título, descrição, prazo e referência da disciplina. Salvar não altera a atividade original.'
        ],
        'people.html': [
            'Pessoas',
            'Encontre pessoas pelos filtros de vínculo. Contatos e fotos aparecem conforme as opções de compartilhamento de cada conta.'
        ],
        'settings.html': [
            'Configurações',
            'Use as seções para editar conta, compartilhamento e aparência. Correção do nome completo exige solicitação; mudanças de aparência não alteram o conteúdo de outras pessoas.'
        ],
        'community.html': [
            'Meu painel externo',
            'Acesse suas tarefas e conteúdos disponíveis para a comunidade externa. Um pedido de vínculo institucional depende de conferência administrativa.'
        ],
        'community-settings.html': [
            'Configurações da conta externa',
            'Edite os dados disponíveis, confira seu e-mail e acompanhe solicitações de vínculo. Nome completo tem fluxo próprio de correção.'
        ],
        'campus-map.html': [
            'Mapa do campus',
            'Busque um bloco ou setor. Use o mapa ou a lista de locais. O ? nos controles explica ampliação e navegação; informações a confirmar são identificadas.'
        ],
        'admin.html': [
            'Administração',
            'Escolha Pessoas e conteúdo, Requisitos ou Turmas. Confira o vínculo solicitado antes de aprovar. Desativar preserva histórico. No Catálogo, excluir uma disciplina também exclui suas ofertas e os conteúdos vinculados; confira a lista e digite o nome para confirmar. As turmas e os arquivos originais da biblioteca permanecem.'
        ]
    };
    const forPage = (page) => topics[page] || null;
    function mount(scope = document) {
        const page = location.pathname.split('/').pop();
        const topic = forPage(page);
        if (!topic) return;
        const region = scope.querySelector('.ar-hero, .ar-detail, .admin-intro');
        if (!region || region.querySelector('[data-page-help]')) return;
        region.setAttribute('data-help-region', 'true');
        const host = document.createElement('div');
        host.className = 'ar-page-help-actions';
        region.append(host);
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'ar-page-help';
        trigger.dataset.pageHelp = page;
        trigger.textContent = '?';
        trigger.title = 'Ajuda sobre ' + topic[0];
        trigger.setAttribute('aria-label', trigger.title);
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.addEventListener('click', () => {
            if (document.querySelector('[data-page-help-dialog]')) return;
            const dialog = document.createElement('dialog');
            dialog.className = 'ar-dialog ar-page-help-dialog';
            dialog.dataset.pageHelpDialog = 'true';
            const title = document.createElement('h2');
            title.id = 'pageHelpTitle';
            title.textContent = topic[0] + ' — ajuda';
            dialog.setAttribute('aria-labelledby', title.id);
            const description = document.createElement('p');
            description.textContent = topic[1];
            const iconTitle = document.createElement('h3');
            iconTitle.textContent = 'Ícones da aba e da barra superior';
            const iconList = document.createElement('ul');
            iconList.className = 'ar-page-help-icons';
            for (const [label, action, drawing] of [...(iconsByPage[page] || commonIcons), ...headerIcons]) {
                const item = document.createElement('li');
                const icon = document.createElement('span');
                icon.setAttribute('aria-hidden', 'true');
                icon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</svg>';
                const text = document.createElement('span');
                const name = document.createElement('strong');
                name.textContent = label;
                const detail = document.createElement('span');
                detail.textContent = ' ' + action;
                text.append(name, detail);
                item.append(icon, text);
                iconList.append(item);
            }
            const close = document.createElement('button');
            close.type = 'button';
            close.className = 'ar-btn ar-btn--secondary';
            close.textContent = 'Fechar';
            close.addEventListener('click', () => dialog.close());
            dialog.addEventListener(
                'close',
                () => {
                    dialog.remove();
                    if (trigger.isConnected) trigger.focus({ preventScroll: true });
                },
                { once: true }
            );
            const permissions = document.createElement('p');
            permissions.textContent = 'Ações como editar, excluir e fixar só aparecem quando sua conta tem permissão para aquele item.';
            dialog.append(title, description, iconTitle, permissions, iconList, close);
            document.body.append(dialog);
            if (window.Arcadia.dialogShell) window.Arcadia.dialogShell.open(dialog);
            else dialog.showModal();
        });
        host.append(trigger);
    }
    return { forPage, mount };
});
