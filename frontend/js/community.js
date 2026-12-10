/* Perfil da comunidade externa, sem carregar rotas ou controles institucionais. */
(async function () {
    'use strict';
    const A = window.Arcadia;
    const session = A.auth.getSessao();
    if (!A.token.get() || !session.logado) {
        window.location.href = 'login.html';
        return;
    }
    if (session.tipo_usuario !== 'externo') {
        window.location.href = 'dashboard.html';
        return;
    }
    const status = document.getElementById('externalStatus');
    const settingsView = location.pathname.endsWith('/community-settings.html');
    if (settingsView) document.title = 'Configurações — Comunidade externa · Arcádia';
    else loadDashboardTasks();

    async function loadDashboardTasks() {
        const list = document.getElementById('externalTasks');
        const feedback = document.getElementById('externalTasksStatus');
        if (!list || !feedback) return;
        try {
            const tasks = await A.api.expect(A.api.get('/api/tasks'));
            const pending = tasks.filter(task => !task.arquivada_em && task.status !== 'concluida');
            for (const task of pending.slice(0, 5)) {
                const item = document.createElement('li');
                item.textContent = task.titulo;
                list.append(item);
            }
            feedback.textContent = !pending.length
                ? 'Você não tem tarefas pendentes.'
                : pending.length > 5 ? 'Mostrando 5 de ' + pending.length + ' tarefas pendentes.' : '';
        } catch {
            feedback.textContent = 'Não foi possível carregar as tarefas. Abra Tarefas para tentar novamente.';
        }
    }
    try {
        const options =
            typeof AbortSignal !== 'undefined' && AbortSignal.timeout
                ? { signal: AbortSignal.timeout(15000) }
                : {};
        const profile = await A.api.expect(A.api.get('/api/external/me', options));
        const greeting = document.getElementById('externalGreeting');
        if (greeting)
            greeting.textContent = settingsView
                ? 'Configurações'
                : 'Olá, ' + A.formatPersonName(profile.nome).split(' ')[0];
        if (!settingsView) return;
        document.getElementById('externalName').textContent =
            A.firstPersonName?.(profile.nome) || A.formatPersonName(profile.nome).split(/\s+/)[0];
        document.getElementById('externalEmail').textContent = profile.email;
        document.getElementById('externalOrganization').textContent =
            profile.organizacao || 'Não informada';
        status.textContent = '';
        const editor = document.createElement('details');
        editor.className = 'ar-external-edit';
        const summary = document.createElement('summary');
        summary.textContent = 'Editar meus dados';
        const form = document.createElement('form'),
            inputs = {};
        for (const [name, label, max] of [
            ['nome', 'Nome', 100],
            ['telefone', 'Telefone', 20],
            ['organizacao', 'Organização', 120]
        ]) {
            const wrap = document.createElement('label');
            wrap.textContent = label;
            const input = document.createElement('input');
            input.name = name;
            input.maxLength = max;
            input.value = profile[name] || '';
            input.required = name === 'nome';
            input.readOnly = name === 'nome';
            input.type = name === 'telefone' ? 'tel' : 'text';
            wrap.append(input);
            form.append(wrap);
            inputs[name] = input;
        }
        const hint = document.createElement('p');
        hint.textContent =
            'Para corrigir o nome completo, use Correção de nome. Para alterar o e-mail, use E-mail de acesso.';
        const feedback = document.createElement('p');
        feedback.setAttribute('role', 'status');
        const save = document.createElement('button');
        save.type = 'submit';
        save.textContent = 'Salvar meus dados';
        form.append(hint, feedback, save);
        editor.append(summary, form);
        document.querySelector('[aria-labelledby="profileTitle"]').append(editor);
        form.onsubmit = async (event) => {
            event.preventDefault();
            save.disabled = true;
            try {
                const result = await A.api.expect(
                    A.api.put(
                        '/api/external/space/profile',
                        Object.fromEntries(
                            Object.entries(inputs).map(([name, input]) => [name, input.value])
                        )
                    )
                );
                document.getElementById('externalName').textContent =
                    A.firstPersonName?.(inputs.nome.value) ||
                    A.formatPersonName(inputs.nome.value).split(/\s+/)[0];
                document.getElementById('externalOrganization').textContent =
                    inputs.organizacao.value || 'Não informada';
                const requestForm = document.getElementById('teacherRequestForm');
                if (requestForm) requestForm.elements.nome.value = inputs.nome.value;
                feedback.textContent = result.message;
            } catch (e) {
                feedback.textContent = e.message;
            } finally {
                save.disabled = false;
            }
        };
    } catch {
        if (status) status.textContent = 'Não foi possível carregar o perfil. Tente novamente mais tarde.';
        for (const id of ['externalName', 'externalEmail', 'externalOrganization']) {
            const field = document.getElementById(id);
            if (field) field.textContent = 'Indisponível';
        }
    } finally {
        document.getElementById('accountSettings')?.setAttribute('aria-busy', 'false');
    }
})();
