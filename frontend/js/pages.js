/* Telas do portal: os dados exibidos e as confirmações vêm da API. */
(function (A) {
    'use strict';
    let currentDispose = () => {};
    /* Pesquisa local: acentos, caixa e ordem dos termos não impedem encontrar o projeto. */
    function searchProjects(rows, query = '') {
        const normalize = (text) =>
            String(text ?? '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase();
        const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
        return rows.filter((row) => {
            const text = normalize([row.titulo, row.descricao, row.responsavel_nome].join(' '));
            return terms.every((term) => text.includes(term));
        });
    }
    function mount(options = {}) {
        currentDispose();
        let active = true;
        let retryLoad = null;
        const cleanups = [];
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const dispose = () => {
            active = false;
            controller?.abort();
            for (const cleanup of cleanups.splice(0)) cleanup();
        };
        currentDispose = dispose;
        const root = options.root || document;
        const aborted = () => Object.assign(new Error('Página encerrada.'), { name: 'AbortError' });
        const guard = () => {
            if (!active) throw aborted();
        };
        const api = { ...A.api };
        for (const method of ['get', 'request', 'post', 'put', 'patch', 'del', 'expect'])
            if (typeof A.api[method] === 'function')
                api[method] = (...args) => {
                    guard();
                    if (controller && method !== 'expect') {
                        const index = ['post', 'put', 'patch'].includes(method) ? 2 : 1;
                        args[index] = { ...(args[index] || {}), signal: controller.signal };
                    }
                    return Promise.resolve(A.api[method](...args)).then((value) => {
                        guard();
                        return value;
                    });
                };
        const listen = (target, type, handler) => {
            target.addEventListener(type, handler);
            cleanups.push(() => target.removeEventListener?.(type, handler));
        };
        const $ = (selector) => root.querySelector(selector);
        const $$ = (selector) => Array.from(root.querySelectorAll(selector));
        const esc = (value) =>
            String(value ?? '').replace(
                /[&<>"']/g,
                (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
            );
        /* Copia o endereço da publicação; o campo selecionável cobre navegadores sem clipboard. */
        function addCopyLink(actions, row, project = false) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'ar-btn ar-btn--secondary';
            button.textContent = 'Copiar link';
            button.setAttribute('aria-label', project ? 'Copiar link deste projeto' : 'Copiar link desta publicação');
            const path = project ? '/project.html?id=' + encodeURIComponent(row.id_projeto) : A.noticeLinks.path(row);
            const url = new URL(path, location.origin).href;
            let fallback;
            listen(button, 'click', async () => {
                button.disabled = true;
                try {
                    await navigator.clipboard.writeText(url);
                    A.showToast?.('Link copiado.');
                } catch {
                    if (!fallback) {
                        fallback = document.createElement('input');
                        fallback.type = 'text';
                        fallback.readOnly = true;
                        fallback.value = url;
                        fallback.setAttribute('aria-label', 'Link da publicação para copiar');
                        actions.append(fallback);
                    }
                    fallback.focus();
                    fallback.select();
                    A.showToast?.('Selecione e copie o link exibido.');
                } finally {
                    button.disabled = false;
                }
            });
            actions.append(button);
        }
        const value = (id) => root.querySelector('#' + id)?.value.trim() || '';
        const categories = {
            Enrollment: 'matricula',
            Calls: 'edital',
            Events: 'evento',
            Cancellations: 'cancelamento',
            Calendar: 'calendario',
            Holiday: 'feriado',
            Vacation: 'ferias',
            Birthday: 'aniversario',
            atividades_campus: 'atividades_campus',
            sabado_letivo: 'sabado_letivo',
            periodo_academico: 'periodo_academico',
            culminancia_bimestral: 'culminancia_bimestral',
            recesso: 'recesso',
            registro_academico: 'registro_academico',
            ponto_facultativo: 'ponto_facultativo',
            avaliacao: 'avaliacao',
            interrupcao_presencial: 'interrupcao_presencial',
            ferias_docentes: 'ferias_docentes'
        };
        const audiences = {
            All: 'todos',
            Student: 'discente',
            Professor: 'docente',
            Staff: 'servidor',
            External: 'externo'
        };
        const tracks = {
            Research: 'pesquisa',
            Extension: 'extensao',
            Teaching: 'ensino',
            Innovation: 'inovacao'
        };
        const statuses = {
            Ready: 'pronto',
            'In review': 'em_analise',
            Requested: 'solicitado',
            Pending: 'pendente'
        };
        const noticeStatuses = { Published: 'publicado', Draft: 'rascunho', Archived: 'arquivado' };
        const displayLabels = {
            matricula: 'Matrícula',
            edital: 'Edital',
            evento: 'Evento',
            cancelamento: 'Cancelamento',
            calendario: 'Calendário',
            feriado: 'Feriado',
            ferias: 'Férias',
            aniversario: 'Aniversário',
            atividades_campus:
                'Encontros pedagógicos, eventos acadêmicos, científicos, artístico-culturais e desportivos e outras atividades do Campus',
            sabado_letivo: 'Sábado letivo',
            periodo_academico: 'Início e término do período letivo',
            culminancia_bimestral: 'Culminância bimestral',
            recesso: 'Recesso',
            registro_academico: 'Cadastro de disciplinas, notas e outras informações acadêmicas',
            ponto_facultativo: 'Ponto facultativo',
            avaliacao: 'Avaliações e exames',
            interrupcao_presencial: 'Interrupção de aulas presenciais',
            ferias_docentes: 'Férias de docentes',
            todos: 'Todos',
            discente: 'Aluno',
            docente: 'Professor',
            servidor: 'Servidor',
            externo: 'Público externo',
            pesquisa: 'Pesquisa',
            extensao: 'Extensão',
            ensino: 'Ensino',
            inovacao: 'Inovação',
            pronto: 'Pronto',
            em_analise: 'Em análise',
            solicitado: 'Solicitado',
            pendente: 'Pendente',
            publicado: 'Publicado',
            rascunho: 'Rascunho',
            arquivado: 'Arquivado'
        };
        const label = (map, v) => displayLabels[v] || v || '—';
        const date = (v) => (v ? String(v).slice(0, 10).split('-').reverse().join('/') : '—');
        const safeUrl = (v) => {
            try {
                const u = new URL(v, api.BASE);
                return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
            } catch {
                return '';
            }
        };
        const error = (e) => {
            if (active && e.name !== 'AbortError')
                A.showToast(e.message || 'Não foi possível conectar ao servidor.');
        };
        const card = (title, description, meta, action = '') =>
            `<article class="ar-card"><h3 class="ar-card-title">${esc(title)}</h3><p class="ar-card-desc">${esc(description)}</p><p class="ar-card-meta">${meta}</p>${action}</article>`;
        const editAction = (kind, row, id) =>
            A.contentEditor?.canEdit(kind, row)
                ? `<button type="button" class="ar-iconbtn ar-content-edit" data-edit-content="${esc(id)}" title="Editar" aria-label="Editar: ${esc(row.titulo || row.nome || 'conteúdo')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5"/></svg></button>`
                : '';
        function editableGrid(target, kind, rows, reload) {
            target.addEventListener('click', (event) => {
                const button = event.target.closest('[data-edit-content]');
                if (button) {
                    const row = rows().find(
                        (row) =>
                            String(row[A.contentFields[kind].id]) === button.dataset.editContent
                    );
                    if (row) A.contentEditor.open(kind, row, reload);
                }
            });
        }
        function linkDescriptions(selector) {
            $$(selector).forEach((element) => A.noticeText.render(element, element.textContent));
        }

        function filterBar(selector, map, rows, field, render) {
            let filter = null;
            const chips = $$(selector + ' .ar-chip');
            chips.forEach((chip) => {
                const text =
                    chip.dataset.vinculo ||
                    chip.dataset.filterKey ||
                    chip.textContent.replace(/\(\d+\)/g, '').trim();
                const count = chip.querySelector('.ar-sup');
                if (count) count.textContent = '(0)';
                chip.addEventListener('click', () => {
                    filter = text === 'All' ? null : map[text];
                    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
                    render();
                });
            });
            return {
                visible: () => rows().filter((row) => !filter || row[field] === filter),
                counts: () =>
                    chips.forEach((chip) => {
                        const text =
                            chip.dataset.vinculo ||
                            chip.dataset.filterKey ||
                            chip.textContent.replace(/\(\d+\)/g, '').trim();
                        const count = chip.querySelector('.ar-sup');
                        if (count)
                            count.textContent =
                                '(' +
                                rows().filter((r) => text === 'All' || r[field] === map[text])
                                    .length +
                                ')';
                        const hero = $('.ar-hero-count');
                        if (hero) hero.textContent = '(' + rows().length + ')';
                        const nav = $('a[aria-current="page"] .ar-sup');
                        if (nav) nav.textContent = '(' + rows().length + ')';
                    })
            };
        }

        async function notices() {
            let rows = [];
            const grid = $('#noticesCardsGrid');
            const table = $('[data-view-panel="tabela"] tbody');
            const board = $('[data-view-panel="quadro"]');
            const compact = $('#noticeCompactList');
            const canManage =
                Boolean(A.auth.getSessao().is_admin) ||
                ['docente', 'servidor'].includes(A.auth.getSessao().tipo_usuario);
            $('#btnNewNotice').style.display = canManage ? '' : 'none';
            $('#btnDeleteSel').style.display = 'none';
            const bar = filterBar(
                '#chipbarCategories',
                categories,
                () => rows,
                'categoria',
                render
            );
            const filterDetails = $('#noticeFilterDetails');
            filterDetails.open = false;
            if (new URLSearchParams(location.search).get('tipo') === 'noticia')
                $('#filterNoticeType').value = 'noticia';
            /* Situação abre todas as colunas sem herdar o filtro inicial de publicados. */
            let statusFilterTouched = false;
            function statusViewDefaults() {
                if (!statusFilterTouched && $('[data-notice-views] [data-view="quadro"][aria-pressed="true"]'))
                    $$('[data-filter-situacao]').forEach(input => { input.checked = true; });
            }
            $('[data-notice-views]')?.addEventListener('click', () => {
                queueMicrotask(() => { statusViewDefaults(); render(); });
            });
            $$('[data-filter-situacao]').forEach(input => input.addEventListener('change', () => { statusFilterTouched = true; }));
            statusViewDefaults();
            function visible() {
                const text = value('filterTextNotices').toLowerCase();
                const type = $('#filterNoticeType').value;
                const audience = $$('[data-filter-publico]:checked').map(
                    (c) => audiences[c.dataset.filterPublico]
                );
                const status = $$('[data-filter-situacao]:checked').map(
                    (c) => noticeStatuses[c.dataset.filterSituacao]
                );
                return A.noticeFilters.sort(
                    bar
                        .visible()
                        .filter(
                            (r) =>
                                (!type || (r.tipo_publicacao || 'aviso') === type) &&
                                (!text || `${r.titulo} ${r.resumo}`.toLowerCase().includes(text)) &&
                                A.noticeFilters.audienceMatches(r, audience) &&
                                status.includes(r.situacao)
                        ),
                    $('#noticeSort')?.value || 'recent'
                );
            }
            function noticeCard(r) {
                let html = card(
                    r.titulo,
                    r.resumo,
                    `${r.tipo_publicacao === 'noticia' ? 'Notícia' : 'Aviso'} · ${esc(label(categories, r.categoria))} · ${esc(A.noticeAudiences.format(r.publico_alvo))} · ${date(r.data_publicacao)}`,
                    `<div class="ar-notice-card-actions"><a class="ar-link ar-card-open" href="${A.noticeLinks.path(r)}" aria-label="Abrir publicação: ${esc(r.titulo)}">Abrir publicação</a>${A.noticeActions.canDelete(r) ? `<button type="button" class="ar-iconbtn btn-edit" data-id="${esc(r.id_aviso)}" aria-label="Editar publicação: ${esc(r.titulo)}" title="Editar publicação"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5"/></svg></button><button type="button" class="ar-iconbtn btn-delete" data-id="${esc(r.id_aviso)}" aria-label="Excluir publicação: ${esc(r.titulo)}" title="Excluir publicação"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button>` : ''}</div>`
                );
                if (r.urgente === true || r.urgente === 1) html = html.replace('<h3', '<span class="ar-pinned-label ar-urgent-label"><span aria-hidden="true">!</span> Urgente</span><h3');
                if (r.fixado === true || r.fixado === 1) html = html.replace('<h3', '<span class="ar-pinned-label"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m16 3 5 5-4 2-3 5-3-3-5 3 3-5-3-3 5-3 2-4Z M9 15l-6 6"/></svg>Fixado</span><h3');
                return A.noticeCover?.valid(r.capa)
                    ? html
                          .replace('class="ar-card"', 'class="ar-card ar-notice-with-cover"')
                          .replace('<h3', A.noticeCover.markup(r.capa, 'Capa: ' + r.titulo) + '<h3')
                    : html;
            }
            function render() {
                const all = $('[data-filter-publico="All"]').checked;
                const specific = $$('[data-filter-publico]:not([data-filter-publico="All"])');
                specific.forEach((input) => {
                    input.disabled = all;
                });
                $('#noticeAudienceHint').textContent = A.noticeFilters.audienceHint(
                    all,
                    specific.filter((input) => input.checked).length
                );
                const selectedStatuses = $$('[data-filter-situacao]:checked');
                const categorySummary = $('#noticeCategorySelection');
                const selectedCategory = $$('#chipbarCategories [aria-pressed="true"]')[0]?.dataset
                    .filterKey;
                if (categorySummary)
                    categorySummary.textContent =
                        !selectedCategory || selectedCategory === 'All'
                            ? 'Todas'
                            : label(categories, categories[selectedCategory]);
                const publicSummary = $('#noticePublicSelection');
                if (publicSummary)
                    publicSummary.textContent = all
                        ? 'Todos'
                        : specific
                              .filter((input) => input.checked)
                              .map((input) =>
                                  label(audiences, audiences[input.dataset.filterPublico])
                              )
                              .join(', ') || 'Nenhum';
                const statusSummary = $('#noticeStatusSelection');
                if (statusSummary)
                    statusSummary.textContent =
                        selectedStatuses
                            .map((input) =>
                                label(noticeStatuses, noticeStatuses[input.dataset.filterSituacao])
                            )
                            .join(', ') || 'Nenhuma';
                const activeFilters =
                    Number(!!value('filterTextNotices')) +
                    Number(!!$('#filterNoticeType').value) +
                    Number(!all) +
                    Number(
                        selectedStatuses.length !== 1 ||
                            selectedStatuses[0]?.dataset.filterSituacao !== 'Published'
                    ) +
                    Number(
                        $$('#chipbarCategories [aria-pressed="true"]').some(
                            (chip) => chip.dataset.filterKey !== 'All'
                        )
                    );
                $('#noticeFilterSummary').textContent = activeFilters
                    ? activeFilters + (activeFilters === 1 ? ' ativo' : ' ativos')
                    : '';
                const list = visible();
                grid.innerHTML = list.map(noticeCard).join('') || '<p>Nenhum aviso encontrado.</p>';
                if (compact) {
                    compact.innerHTML =
                        list.map(r => '<li>' + noticeCard(r) + '</li>')
                            .join('') || '<li>Nenhuma publicação encontrada.</li>';
                }
                table.innerHTML = list
                    .map(
                        (r) =>
                            `<tr data-id="${esc(r.id_aviso)}"><td><input type="checkbox" class="row-select" aria-label="Selecionar aviso" ${A.noticeActions.canDelete(r) ? '' : 'disabled'}></td><td><a href="${A.noticeLinks.path(r)}">${esc(r.titulo)}</a></td><td>${esc(label(categories, r.categoria))}</td><td>${esc(A.noticeAudiences.format(r.publico_alvo))}</td><td>${date(r.data_publicacao)}</td><td>${esc(label(noticeStatuses, r.situacao))}</td><td>${A.noticeActions.canDelete(r) ? `<button type="button" class="ar-btn ar-btn--sm btn-edit" data-id="${esc(r.id_aviso)}">Editar</button><button type="button" class="ar-btn ar-btn--sm btn-delete" data-id="${esc(r.id_aviso)}">Excluir</button>` : ''}</td></tr>`
                    )
                    .join('');
                board.innerHTML =
                    '<div class="ar-content-board">' +
                    Object.entries(noticeStatuses)
                        .map(([, status]) => {
                            const items = list.filter((row) => row.situacao === status);
                            return (
                                '<section class="ar-board-column" data-status="' +
                                esc(status) +
                                '"><h3>' +
                                esc(label(noticeStatuses, status)) +
                                ' <small>' +
                                items.length +
                                '</small></h3>' +
                                (items.map(noticeCard).join('') || '<p>Nenhuma publicação.</p>') +
                                '</section>'
                            );
                        })
                        .join('') +
                    '</div>';
                $$(
                    '#noticesCardsGrid .ar-card-desc, #noticeCompactList .ar-card-desc, [data-view-panel="quadro"] .ar-card-desc'
                ).forEach((element) => A.noticeText.render(element, element.textContent));
                if (A.noticeCover?.linkCard) $$('#noticesCardsGrid .ar-card').forEach(card => A.noticeCover.linkCard(card,card.querySelector('a[href*="/noticias/"]')));
                A.renderIcons?.(root);
                $('#noticesSummary').textContent =
                    `${list.length} ${list.length === 1 ? 'publicação' : 'publicações'}`;
                $('#btnDeleteSel').style.display = rows.some((r) => A.noticeActions.canDelete(r))
                    ? ''
                    : 'none';
                bar.counts();
                $$('[data-filter-publico], [data-filter-situacao]').forEach((input) => {
                    const count = input.closest('label').querySelector('.ar-check-count');
                    if (count)
                        count.textContent = input.dataset.filterPublico
                            ? A.noticeFilters.audienceCount(
                                  rows,
                                  audiences[input.dataset.filterPublico]
                              )
                            : rows.filter(
                                  (r) => r.situacao === noticeStatuses[input.dataset.filterSituacao]
                              ).length;
                });
                $('#checkSelectAll').checked = false;
                selection();
            }
            async function reload() {
                retryLoad = reload;
                rows = await api.expect(api.get('/api/notices'));
                render();
            }
            function selected() {
                return $$('.row-select:checked').map((c) => c.closest('tr').dataset.id);
            }
            function selection() {
                const ids = selected();
                $('#selectionBar').style.display = ids.length ? 'block' : 'none';
                $('#selCountText').textContent = `${ids.length} selecionados`;
            }
            async function remove(ids) {
                try {
                    await A.noticeActions.remove(
                        rows.filter((r) => ids.includes(String(r.id_aviso))),
                        reload
                    );
                } catch (e) {
                    error(e);
                    await reload();
                }
            }
            function csv(ids) {
                const list = ids ? rows.filter((r) => ids.includes(String(r.id_aviso))) : visible();
                const cell = (v) =>
                    '"' +
                    String(v ?? '')
                        .replace(/^[=+@-]/, "'$&")
                        .replace(/"/g, '""') +
                    '"';
                const content = [
                    ['Título', 'Resumo', 'Categoria', 'Público', 'Situação'],
                    ...list.map((r) => [
                        r.titulo,
                        r.resumo,
                        r.categoria,
                        r.publico_alvo,
                        r.situacao
                    ])
                ]
                    .map((r) => r.map(cell).join(','))
                    .join('\r\n');
                const url = URL.createObjectURL(
                    new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' })
                );
                const a = document.createElement('a');
                a.href = url;
                a.download = 'avisos.csv';
                a.click();
                URL.revokeObjectURL(url);
            }
            $('#btnNewNotice').addEventListener('click', () => {
                if (A.auth.exigirLogin()) A.noticeEditor.open(null, reload);
            });
            $('#filterTextNotices').addEventListener('input', render);
            $('#filterNoticeType').addEventListener('change', render);
            $('#noticeSort')?.addEventListener('change', render);
            $$('[data-filter-publico], [data-filter-situacao]').forEach((c) =>
                c.addEventListener('change', render)
            );
            table.addEventListener('change', selection);
            [table, grid, board, compact].filter(Boolean).forEach((panel) =>
                panel.addEventListener('click', (e) => {
                    const edit = e.target.closest('.btn-edit');
                    if (edit) {
                        const notice = rows.find((r) => String(r.id_aviso) === edit.dataset.id);
                        if (notice) A.noticeEditor.open(notice, reload);
                        return;
                    }
                    const btn = e.target.closest('.btn-delete');
                    if (btn) remove([btn.dataset.id]).catch(error);
                })
            );
            $('#checkSelectAll').addEventListener('change', (e) => {
                $$('.row-select:not(:disabled)').forEach((c) => {
                    c.checked = e.target.checked;
                });
                selection();
            });
            $('#btnClearSel').addEventListener('click', () => {
                $$('.row-select').forEach((c) => {
                    c.checked = false;
                });
                selection();
            });
            $('#btnDeleteSel').addEventListener('click', () => remove(selected()).catch(error));
            $('#btnExportCsv').addEventListener('click', () => csv());
            $('#btnExportSel').addEventListener('click', () => csv(selected()));
            grid.innerHTML = '<p>Carregando avisos...</p>';
            table.innerHTML = '';
            board.innerHTML = '';
            await reload();
        }

        /* Apresentações de conteúdo: tabela compara campos; quadro agrupa por situação. */
        function contentViews(root, rows, groupKey, groupLabels) {
            if (!root || !A.contentViews) return;
            A.contentViews.update(root, rows, groupKey, groupLabels);
        }
        async function projects() {
            const external = A.auth.getSessao().tipo_usuario === 'externo';
            let registrations = [];
            if (external) $('#btnNovoProjeto').hidden = true;
            let rows = [];
            const grid = $('#gridProjetos');
            const search = $('#filterProjectText');
            const linkedProject = new URLSearchParams(location.search).get('projeto');
            const searchStatus = $('#projectSearchStatus');
            const situations = A.contentFields.projects.fields.find(
                (field) => field[0] === 'situacao'
            )[2];
            const situation = document.createElement('select');
            situation.className = 'ar-content-scope';
            for (const [value, title] of [
                ['', 'Todas as situações'],
                ...Object.entries(situations)
            ]) {
                const option = document.createElement('option');
                option.value = value;
                option.textContent = title;
                situation.append(option);
            }
            const situationLabel = document.createElement('label');
            situationLabel.className = 'ar-field';
            situationLabel.append('Situação do projeto', situation);
            $('#chipbarProjetos').after(situationLabel);
            situation.addEventListener('change', render);
            const order = document.createElement('select');
            order.id = 'projectSort';
            order.setAttribute('aria-label', 'Ordenar projetos');
            for (const [value,text] of [['recent','Mais recentes'],['oldest','Mais antigos'],['title','Título A–Z'],['title-desc','Título Z–A']]) {
                const option = document.createElement('option');option.value=value;option.textContent=text;order.append(option);
            }
            const orderLabel = document.createElement('label');orderLabel.className='ar-field';orderLabel.append('Ordenar por',order);
            situationLabel.after(orderLabel);order.addEventListener('change',render);
            const bar = filterBar(
                '#chipbarProjetos',
                tracks,
                () =>
                    searchProjects(rows, search?.value).filter(
                        (row) => !situation.value || row.situacao === situation.value
                    ),
                'eixo',
                render
            );
            function projectActions(r) {
                if (external) {
                    const registration = registrations.find(
                        (item) => Number(item.id_projeto) === Number(r.id_projeto)
                    );
                    if (registration && ['inscrito', 'aprovado'].includes(registration.status))
                        return `<p>Você está inscrito.</p><button type="button" class="ar-btn ar-btn--secondary" data-cancel="${esc(r.id_projeto)}">Cancelar inscrição</button>`;
                    if (registration?.status === 'recusado')
                        return '<p>Sua inscrição foi recusada.</p>';
                    if (
                        [true, 1].includes(r.permite_externos) &&
                        r.aprovacao === 'aprovado' &&
                        ['ativo', 'inscricoes'].includes(r.situacao)
                    )
                        return `<button type="button" class="ar-btn ar-btn--secondary" data-register="${esc(r.id_projeto)}">Inscrever-se</button>`;
                    return '<p>Inscrições externas indisponíveis neste projeto.</p>';
                }
                return A.auth.getSessao().tipo_usuario === 'discente' && r.aprovacao === 'aprovado'
                    ? `<button type="button" class="ar-btn ar-btn--secondary" data-register="${esc(r.id_projeto)}">Inscrever-se</button><button type="button" class="ar-btn ar-btn--ghost" data-cancel="${esc(r.id_projeto)}">Cancelar inscrição</button>`
                    : '';
            }
            function render() {
                const visible = A.noticeFilters.sort(bar.visible(), order.value || 'recent');
                if (searchStatus)
                    searchStatus.textContent =
                        visible.length +
                        ' de ' +
                        rows.length +
                        (rows.length === 1 ? ' projeto' : ' projetos');
                grid.innerHTML =
                    visible
                        .map((r) => {
                            let markup = card(
                                r.titulo,
                                A.noticeText.summary(r.descricao),
                                `${esc(label(tracks, r.eixo))} · ${esc(situations[r.situacao] || r.situacao || '')} · ${esc(r.responsavel_nome || '')}${r.aprovacao ? `<br>Revisão da publicação: ${esc({ pendente: 'Em análise', aprovado: 'Aprovada', recusado: 'Recusada' }[r.aprovacao] || r.aprovacao)}` : ''}`,
                                `<div class="ar-card-actions"><a class="ar-link ar-card-open" data-open-project="${esc(r.id_projeto)}" href="project.html?id=${encodeURIComponent(r.id_projeto)}" aria-label="Ver projeto: ${esc(r.titulo)}" title="Abrir projeto">Abrir projeto</a>` + projectActions(r) + editAction('projects', r, r.id_projeto) +
                                (A.projectActions?.canDelete() ? `<button type="button" class="ar-iconbtn ar-project-delete" data-delete-project="${esc(r.id_projeto)}" title="Excluir projeto" aria-label="Excluir projeto: ${esc(r.titulo)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button>` : '') + '</div>'
                            );
                            if (r.fixado === true || r.fixado === 1) markup = markup.replace('<h3','<span class="ar-pinned-label"><span data-icon="pin" aria-hidden="true"></span>Fixado</span><h3');
                            return A.noticeCover?.valid(r.capa)
                                ? markup.replace('class="ar-card"','class="ar-card ar-notice-with-cover"').replace(
                                      '<h3',
                                      A.noticeCover.markup(r.capa, 'Capa: ' + r.titulo) + '<h3'
                                  )
                                : markup;
                        })
                        .join('') || '<p>Nenhum projeto encontrado.</p>';
                if (A.noticeCover?.linkCard) grid.querySelectorAll('.ar-card').forEach(card => A.noticeCover.linkCard(card, card.querySelector('[data-open-project]')));
                A.renderIcons?.(root);
                linkDescriptions('#gridProjetos .ar-card-desc');
                contentViews(grid, visible, 'situacao', situations);
                bar.counts();
            }
            if (search) listen(search, 'input', render);
            async function reload() {
                retryLoad = reload;
                rows = await api.expect(api.get('/api/projects'));
                if (external) {
                    try {
                        registrations = await api.expect(
                            api.get('/api/external/space/registrations')
                        );
                    } catch (e) {
                        registrations = [];
                        error(e);
                    }
                }
                if (A.auth.getSessao().id_usuario) {
                    const mine = await api.expect(api.get('/api/projects/my'));
                    rows = [
                        ...new Map([...rows, ...mine].map((row) => [row.id_projeto, row])).values()
                    ];
                }
                if (linkedProject && search && !search.value) {
                    const linked = rows.find(row => String(row.id_projeto) === linkedProject);
                    if (linked) search.value = linked.titulo;
                }
                render();
            }
            $('#btnNovoProjeto')?.addEventListener('click', () => {
                if (A.auth.exigirLogin()) A.contentEditor.open('projects', null, reload);
            });
            editableGrid(grid, 'projects', () => rows, reload);
            listen(grid,'click',event=>{

            });
            listen(grid, 'click', async (event) => {
                const button = event.target.closest('[data-delete-project]');
                if (!button || button.disabled) return;
                const project = rows.find(row => String(row.id_projeto) === button.dataset.deleteProject);
                if (!project) return;
                button.disabled = true;
                try { await A.projectActions.remove(project, reload); }
                catch (failure) { error(failure); }
                finally { button.disabled = false; }
            });
            grid.addEventListener('click', async (e) => {
                const button = e.target.closest('[data-register], [data-cancel]');
                if (!button) return;
                button.disabled = true;
                try {
                    const id = button.dataset.register || button.dataset.cancel;
                    const projectBase = external ? '/api/external/space/projects' : '/api/projects';
                    await api.expect(
                        button.dataset.register
                            ? api.post(`${projectBase}/${id}/register`)
                            : api.del(`${projectBase}/${id}/register`)
                    );
                    A.showToast(
                        button.dataset.register ? 'Inscrição realizada.' : 'Inscrição cancelada.'
                    );
                    await reload();
                } catch (e) {
                    error(e);
                } finally {
                    button.disabled = false;
                }
            });
            grid.innerHTML = '<p>Carregando projetos...</p>';
            await reload();
        }

        async function calendar() {
            const external = A.auth.getSessao().tipo_usuario === 'externo';
            let rows = [],
                managedRows = [];
            const container = $('.ar-panel-body');
            const canManage =
                Boolean(A.auth.getSessao().is_admin) ||
                ['docente', 'servidor'].includes(A.auth.getSessao().tipo_usuario);
            const institutional =
                Boolean(A.auth.getSessao().id_usuario) &&
                A.auth.getSessao().tipo_usuario !== 'externo';
            $('#btnNewEvent').style.display = institutional || external ? '' : 'none';
            if (!institutional) {
                $('.ar-hero-title').textContent = 'Agenda';
                $('.ar-hero-desc').textContent =
                    'Calendários publicados para todos e seus compromissos pessoais. Eventos privados e ocultos não aparecem nesta agenda.';
                $('#calendarSourceFilter').closest('label').hidden = false;
            }
            container.addEventListener('click', (event) => {
                const button = event.target.closest('[data-calendar-remind]');
                if (!button) return;
                const row = scoped().find(
                    (r) => String(r.id_evento) === button.dataset.calendarRemind
                );
                if (row && A.reminderUI) A.reminderUI.open(row, button.dataset.reminderSource);
                else A.showToast('Os lembretes ainda estão carregando. Tente novamente.');
            });
            const audience = $('#calendarAudience');
            audience.closest('label').hidden = !institutional && !external;
            const personal = () => audience.value === 'pessoal';
            const account = external && A.auth.getSessao().id_externo;
            let initialSource = '';
            if (account) {
                const selection = A.calendarCategories.externalSelection(account);
                if (selection?.personal) audience.value = 'pessoal';
                initialSource = selection?.source || '';
            }
            const saveExternalCalendar = () => {
                if (account) A.calendarCategories.externalSelection(account, {
                    personal: personal(), source: $('#calendarSourceFilter').value
                });
            };
            $('#btnImportCalendar').style.display = canManage ? '' : 'none';
            $('#btnImportCalendar').addEventListener('click', () => A.calendarImport.open(reload));
            $('#btnEditEvents').addEventListener('click', () =>
                external
                    ? A.externalAgenda.choose(managedRows, reload)
                    : A.calendarEventEditor.open(managedRows, reload)
            );
            const canDelete = Boolean(A.calendarActions?.canDelete()),
                selectedEvents = new Set();
            let deleting = false,
                selectionStatus,
                wholeCalendarButton;
            const sourcePicker = $('#calendarSourceFilter'),
                viewPicker = $('#calendarViewMode');
            const calendarSearch = $('#calendarSearch');
            calendarSearch.value = new URLSearchParams(location.search).get('busca') || '';
            const searchClear = $('#calendarSearchClear');
            const hasSearch = () => Boolean(calendarSearch.value.trim());
            const listScopeButton = $('#btnCalendarListScope');
            const today = () => new Date().toLocaleDateString('sv-SE');
            let listAll = false;
            const monthState = {
                month: new Date().toLocaleDateString('sv-SE').slice(0, 7),
                day: new Date().toLocaleDateString('sv-SE')
            };
            const holidayYear = $('#holidayYear'),
                holidayRegion = $('#holidayRegion');
            holidayYear.value = monthState.month.slice(0, 4);
            const sourceRows = () =>
                personal()
                    ? managedRows.filter((row) => row.visibilidade === 'pessoal' && !row.oculto)
                    : rows;
            const scoped = () => {
                const source = sourceRows();
                const selected = source
                    .filter(
                        (row) =>
                            !sourcePicker.value ||
                            (row.periodo_letivo || '__avulsos__') === sourcePicker.value
                    )
                    .map((row) => ({
                        ...row,
                        categoria: A.calendarCategories.canonical(row.categoria)
                    }));
                const expanded = personal() || !institutional
                    ? selected
                    : A.calendarHolidays.merge(
                          selected,
                          viewPicker.value === 'month'
                              ? Number(monthState.month.slice(0, 4))
                              : !listAll
                                ? Number(today().slice(0, 4))
                                : Number(holidayYear.value),
                          holidayRegion.value
                      );
                return A.calendarView.searchEvents(expanded, calendarSearch.value);
            };
            audience.addEventListener('change', () => {
                sourcePicker.value = '';
                saveExternalCalendar();
                selectedEvents.clear();
                refreshSources();
                if (hasSearch()) chooseUsefulMonth();
                render();
            });
            holidayYear.addEventListener('change', () => {
                if (!holidayYear.checkValidity() || !holidayYear.value) return;
                monthState.month = holidayYear.value + monthState.month.slice(4);
                monthState.day = monthState.month + '-01';
                render();
            });
            holidayRegion.addEventListener('change', () => render());
            const visibleRows = () =>
                viewPicker.value === 'month'
                    ? A.calendarView.inMonth(bar.visible(), monthState.month)
                    : listAll || hasSearch()
                      ? bar.visible()
                      : A.calendarView.onDay(bar.visible(), today());
            if (canDelete) {
                const controls = document.createElement('div');
                controls.className = 'ar-calendar-tools';
                for (const [text, action] of [
                    [
                        'Marcar todos visíveis',
                        () => {
                            for (const row of visibleRows())
                                if (!row.automatico) selectedEvents.add(String(row.id_evento));
                            syncSelection();
                        }
                    ],
                    [
                        'Selecionar calendário inteiro',
                        () => {
                            selectedEvents.clear();
                            for (const row of A.calendarView.entireCalendar(
                                rows,
                                sourcePicker.value
                            ))
                                selectedEvents.add(String(row.id_evento));
                            syncSelection();
                        }
                    ],
                    [
                        'Desmarcar todos',
                        () => {
                            selectedEvents.clear();
                            syncSelection();
                        }
                    ],
                    ['Apagar selecionados', () => removeEvents([...selectedEvents])]
                ]) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'ar-btn ar-btn--quiet ar-btn--sm';
                    button.textContent = text;
                    button.addEventListener('click', () => {
                        if (!deleting) action();
                    });
                    controls.append(button);
                    if (text === 'Selecionar calendário inteiro') {
                        wholeCalendarButton = button;
                        button.title =
                            'Escolha um calendário/período para selecionar todos os eventos, inclusive de outros meses e categorias.';
                    }
                }
                selectionStatus = document.createElement('p');
                selectionStatus.className = 'ar-calendar-selection';
                selectionStatus.setAttribute('role', 'status');
                controls.append(selectionStatus);
                const selection = document.createElement('details');
                selection.className = 'ar-calendar-selection-tools';
                const summary = document.createElement('summary');
                summary.textContent = 'Selecionar e excluir eventos';
                selection.append(summary, controls);
                $('#calendarOptions .ar-calendar-options-body').append(selection);
                container.addEventListener('change', (event) => {
                    const id = event.target.dataset.calendarSelect;
                    if (id) {
                        if (event.target.checked) selectedEvents.add(id);
                        else selectedEvents.delete(id);
                        syncSelection();
                    }
                });
                container.addEventListener('click', (event) => {
                    const button = event.target.closest('[data-calendar-delete]');
                    if (button) removeEvents([button.dataset.calendarDelete]);
                });
            }
            function syncSelection() {
                container.querySelectorAll('[data-calendar-select]').forEach((input) => {
                    input.checked = selectedEvents.has(input.dataset.calendarSelect);
                });
                if (selectionStatus)
                    selectionStatus.textContent =
                        selectedEvents.size +
                        ' evento(s) selecionado(s). ' +
                        (sourcePicker.value
                            ? 'Calendário: ' +
                              sourcePicker.selectedOptions[0].textContent +
                              '. A seleção inteira inclui outros meses e categorias.'
                            : 'Escolha um calendário/período para selecionar todos os seus eventos.');
                if (wholeCalendarButton)
                    wholeCalendarButton.disabled = !sourcePicker.value || !scoped().length;
            }
            async function removeEvents(ids) {
                if (deleting) return;
                deleting = true;
                try {
                    await A.calendarActions.remove(
                        rows.filter((row) => ids.includes(String(row.id_evento))),
                        reload,
                        {
                            scope: sourcePicker.value
                                ? sourcePicker.selectedOptions[0].textContent
                                : 'Eventos selecionados'
                        }
                    );
                } catch (failure) {
                    error(failure);
                } finally {
                    deleting = false;
                }
            }
            const bar = filterBar(
                '.ar-chipbar',
                Object.fromEntries(
                    Object.keys(A.calendarCategories.options).map((key) => [key, key])
                ),
                scoped,
                'categoria',
                () => {
                    selectedEvents.clear();
                    render();
                }
            );
            function chooseUsefulMonth() {
                if (!A.calendarView.inMonth(scoped(), monthState.month).length) {
                    const first = scoped()
                        .map((row) => A.calendarView.iso(row.data_evento))
                        .filter(Boolean)
                        .sort()[0];
                    if (first) {
                        monthState.month = first.slice(0, 7);
                        monthState.day = first;
                    }
                }
            }
            listen(calendarSearch, 'input', () => {
                selectedEvents.clear();
                if (hasSearch()) chooseUsefulMonth();
                render();
            });
            listen(searchClear, 'click', () => {
                calendarSearch.value = '';
                selectedEvents.clear();
                render();
                calendarSearch.focus();
            });
            sourcePicker.addEventListener('change', () => {
                saveExternalCalendar();
                selectedEvents.clear();
                chooseUsefulMonth();
                render();
            });
            viewPicker.addEventListener('change', () => {
                listAll = false;
                selectedEvents.clear();
                if (viewPicker.value === 'month') chooseUsefulMonth();
                render();
            });
            listScopeButton.addEventListener('click', () => {
                listAll = !listAll;
                selectedEvents.clear();
                render();
            });
            $('.ar-panel-label').textContent = 'Calendário acadêmico';
            function render() {
                if (viewPicker.value === 'month') holidayYear.value = monthState.month.slice(0, 4);
                $('#holidayYearField').hidden =
                    personal() || viewPicker.value === 'month' || !listAll;
                const isList = viewPicker.value === 'list';
                listScopeButton.hidden = !isList || hasSearch();
                listScopeButton.textContent = listAll ? 'Eventos de hoje' : 'Todos os eventos';
                listScopeButton.setAttribute('aria-pressed', String(listAll));
                const listStatus = $('#calendarListStatus');
                listStatus.hidden = !isList;
                listStatus.textContent = hasSearch()
                    ? 'Resultados da pesquisa em todas as datas dos calendários selecionados.'
                    : listAll
                    ? 'Todos os eventos dos calendários e categorias selecionados.'
                    : 'Eventos de hoje · ' + new Date().toLocaleDateString('pt-BR');
                $('.ar-calendar-holiday-options').hidden = personal() || !institutional;
                $('#btnImportCalendar').style.display = canManage && !personal() ? '' : 'none';
                $('.ar-panel-label').textContent = personal()
                    ? 'Meu calendário pessoal'
                    : institutional
                      ? 'Calendário acadêmico'
                      : 'Agenda comum';
                $('.ar-calendar-public-label').textContent = personal() ? 'Só você' : 'Público';
                const categoryChip = $('.ar-chipbar [aria-pressed="true"]');
                const categoryText =
                    categoryChip?.textContent.replace(/\(\d+\)/g, '').trim() || 'Todos';
                $('#calendarOptions > summary').textContent =
                    categoryText === 'Todos'
                        ? 'Filtros e opções'
                        : 'Filtros e opções · 1 categoria ativa';
                $('#calendarFilterStatus').textContent =
                    categoryText === 'Todos' ? 'Todas as categorias' : 'Categoria: ' + categoryText;
                let target = container,
                    list = visibleRows();
                const searchCount = bar.visible().length;
                searchClear.hidden = !hasSearch();
                $('#calendarSearchStatus').textContent = hasSearch()
                    ? searchCount + ' evento(s) encontrado(s). ' + (isList ? 'Exibindo todas as datas.' : 'A grade mostra o mês selecionado; use Lista para ver todas as datas.')
                    : '';
                if (viewPicker.value === 'month') {
                    const result = A.calendarView.render(container, list, monthState, render, {
                        reminderCounts: A.reminderUI?.calendarCounts?.()
                    });
                    target = result.agenda;
                    list = result.events;
                }
                target.innerHTML =
                    list
                        .map((r) => {
                            const iso = String(r.data_evento || '').slice(0, 10),
                                month =
                                    [
                                        'JAN',
                                        'FEV',
                                        'MAR',
                                        'ABR',
                                        'MAI',
                                        'JUN',
                                        'JUL',
                                        'AGO',
                                        'SET',
                                        'OUT',
                                        'NOV',
                                        'DEZ'
                                    ][Number(iso.slice(5, 7)) - 1] || '—';
                            const dates = A.calendarEventEditor.metadata(r);
                            const description = [
                                String(r.descricao || '').trim(),
                                String(r.local || '').trim()
                                    ? 'Local: ' + String(r.local).trim()
                                    : ''
                            ]
                                .filter(Boolean)
                                .map(esc)
                                .join(' · ');
                            const details = !description
                                ? ''
                                : (r.descricao || '').includes('PDF SHA-256:')
                                  ? '<details><summary>Descrição e fonte</summary><div class="ar-row-meta">' +
                                    description +
                                    '</div></details>'
                                  : '<div class="ar-row-meta">' + description + '</div>';
                            return (
                                '<div class="ar-row ar-calendar-event" data-event-category="' +
                                esc(r.categoria) +
                                '">' +
                                (canDelete && !r.automatico
                                    ? '<input type="checkbox" data-calendar-select="' +
                                      esc(r.id_evento) +
                                      '" aria-label="Selecionar ' +
                                      esc(r.titulo) +
                                      '">'
                                    : '') +
                                '<span class="ar-row-date" aria-label="' +
                                esc(date(r.data_evento)) +
                                '"><b>' +
                                esc(iso.slice(8, 10)) +
                                '</b><small>' +
                                month +
                                '</small></span><span class="ar-row-main"><div class="ar-row-title">' +
                                esc(r.titulo) +
                                '</div><div class="ar-row-meta">' +
                                esc(dates) +
                                '</div>' +
                                details +
                                '</span><span class="ar-badge">' +
                                esc(A.calendarCategories.options[r.categoria]) +
                                '</span><span class="ar-calendar-event-actions" role="group" aria-label="Ações de ' +
                                esc(r.titulo) +
                                '">' +
                                (external && personal()
                                    ? `<button type="button" class="ar-btn ar-btn--secondary" data-external-event="${esc(r.id_evento)}">Editar</button>`
                                    : editAction('calendar', r, r.id_evento)) +
                                ((institutional || external) && !r.oculto
                                    ? '<button type="button" class="ar-btn ar-btn--secondary ar-btn--sm" data-calendar-remind="' +
                                      esc(r.id_evento) +
                                      '" data-reminder-source="' +
                                      (r.automatico
                                          ? 'avulso'
                                          : external && personal()
                                            ? 'agenda_externa'
                                            : 'calendario') +
                                      '">Criar lembrete</button>'
                                    : '') +
                                (canDelete && !r.automatico
                                    ? '<button type="button" class="ar-btn ar-btn--quiet ar-btn--sm" data-calendar-delete="' +
                                      esc(r.id_evento) +
                                      '">Apagar</button>'
                                    : '') +
                                '</span></div>'
                            );
                        })
                        .join('') ||
                    (isList && !listAll
                        ? '<p>Nenhum evento para hoje nos filtros selecionados. Use “Todos os eventos” para consultar as outras datas.</p>'
                        : '<p>Nenhum evento encontrado.</p>');
                A.reminderUI?.setCalendarDay?.(
                    viewPicker.value === 'month' ? monthState.day : today()
                );
                linkDescriptions('.ar-panel-body .ar-row-meta');
                syncSelection();
                bar.counts();
            }
            listen(window, 'arcadia:reminders-changed', render);
            function refreshSources() {
                const selected = initialSource || sourcePicker.value;
                initialSource = '';
                sourcePicker.replaceChildren();
                const all = document.createElement('option');
                all.value = '';
                all.textContent = 'Todos os calendários';
                sourcePicker.append(all);
                const groups = [
                    ...new Set(sourceRows().map((row) => row.periodo_letivo || '__avulsos__'))
                ];
                for (const group of groups) {
                    const option = document.createElement('option');
                    option.value = group;
                    option.textContent = group === '__avulsos__' ? 'Eventos avulsos' : group;
                    sourcePicker.append(option);
                }
                sourcePicker.value = groups.includes(selected) ? selected : '';
            }
            async function reload(saved) {
                retryLoad = () => reload();
                if (saved && saved.visibilidade)
                    audience.value = saved.visibilidade === 'pessoal' ? 'pessoal' : 'publico';
                rows = await api.expect(api.get('/api/calendar'));
                managedRows =
                    A.auth.getSessao().id_usuario && A.auth.getSessao().tipo_usuario !== 'externo'
                        ? await api.expect(api.get('/api/calendar/manage'))
                        : external
                          ? await api.expect(api.get('/api/external/space/agenda'))
                          : [];
                $('#btnEditEvents').hidden = external
                    ? !managedRows.length
                    : !managedRows.some((row) => A.contentEditor.canEdit('calendar', row));
                selectedEvents.clear();
                refreshSources();
                if (hasSearch()) chooseUsefulMonth();
                render();
            }
            container.addEventListener('click', (event) => {
                const edit = event.target.closest('[data-external-event]');
                if (external && edit)
                    A.externalAgenda.open(
                        managedRows.find(
                            (row) => String(row.id_evento) === edit.dataset.externalEvent
                        ),
                        reload
                    );
            });
            $('#btnNewEvent').addEventListener('click', () => {
                if (external) {
                    A.externalAgenda.open(null, reload);
                    return;
                }
                if (!canManage && institutional) {
                    audience.value = 'pessoal';
                    refreshSources();
                    render();
                }
                if (A.auth.exigirLogin())
                    A.contentEditor.open('calendar', null, reload, {
                        visibilidade: personal() ? 'pessoal' : 'institucional'
                    });
            });
            editableGrid(container, 'calendar', () => [...rows, ...managedRows], reload);
            container.innerHTML = '<p>Carregando calendário...</p>';
            await reload();
        }

        async function documents() {
            if (!A.auth.estaLogado() || A.auth.getSessao().tipo_usuario === 'externo') {
                const requests = $('.ar-library-requests');
                if (requests) requests.hidden = true;
                return;
            }
            if (!A.auth.exigirLogin()) return;
            let rows = [];
            const grid = $('.ar-card-grid');
            const bar = filterBar('.ar-chipbar', statuses, () => rows, 'status', render);
            function render() {
                grid.innerHTML =
                    bar
                        .visible()
                        .map((r) => {
                            const url =
                                r.status === 'pronto' && r.arquivo ? safeUrl(r.arquivo) : '';
                            const action = url
                                ? `<a class="ar-link" href="${esc(url)}" target="_blank" rel="noopener">Baixar documento</a>`
                                : r.status === 'solicitado'
                                  ? `<button class="ar-btn ar-btn--ghost" type="button" data-cancel="${esc(r.id_documento)}">Cancelar solicitação</button>`
                                  : '';
                            return card(
                                r.titulo,
                                r.descricao || r.motivo,
                                `${esc(r.protocolo || '')} · ${esc(label(statuses, r.status))}`,
                                action + editAction('documents', r, r.id_documento)
                            );
                        })
                        .join('') || '<p>Nenhuma solicitação encontrada.</p>';
                linkDescriptions('.ar-card-grid .ar-card-desc');
                contentViews(grid, bar.visible(), 'status', {
                    solicitado: 'Solicitados',
                    em_analise: 'Em análise',
                    pendente: 'Pendentes',
                    pronto: 'Prontos'
                });
                bar.counts();
            }
            async function reload() {
                retryLoad = reload;
                rows = await api.expect(api.get('/api/documents/my'));
                render();
            }
            $('#btnNovoDoc').addEventListener('click', () => {
                if (A.auth.exigirLogin()) A.contentEditor.open('documents', null, reload);
            });
            editableGrid(grid, 'documents', () => rows, reload);
            grid.addEventListener('click', async (e) => {
                const button = e.target.closest('[data-cancel]');
                if (!button) return;
                button.disabled = true;
                try {
                    if (
                        !(await A.confirmAction({
                            title: 'Cancelar solicitação?',
                            message:
                                'A solicitação deixará de ser processada. Confira o registro antes de confirmar.',
                            items: [
                                rows.find(
                                    (row) => String(row.id_documento) === button.dataset.cancel
                                )?.titulo || 'Solicitação selecionada'
                            ],
                            confirmLabel: 'Cancelar solicitação'
                        }))
                    ) {
                        button.disabled = false;
                        return;
                    }
                    await api.expect(api.del('/api/documents/' + button.dataset.cancel));
                    await reload();
                    A.showToast('Solicitação cancelada.');
                } catch (e) {
                    error(e);
                    button.disabled = false;
                }
            });
            grid.innerHTML = '<p>Carregando solicitações...</p>';
            await reload();
        }

        async function people() {
            let rows = [];
            const grid = $('#gridPessoas');
            const searchPeople = document.createElement('input');
            searchPeople.type='search';searchPeople.className='ar-input';searchPeople.placeholder='Pesquisar pessoas';searchPeople.setAttribute('aria-label','Pesquisar pessoas');
            searchPeople.id = 'peopleSearch';
            const searchField = document.createElement('label');
            searchField.className = 'ar-people-search';
            searchField.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
            searchPeople.value=new URLSearchParams(location.search).get('busca') || '';searchField.append(searchPeople);grid.before(searchField);listen(searchPeople,'input',render);
            const bar = filterBar('#chipbarPessoas', audiences, () => rows, 'tipo_usuario', render);
            function render() {
                const query = searchPeople.value;
                const normalized = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
                const people = bar.visible().filter(row=>normalized(row.nome).includes(normalized(query)));
                grid.replaceChildren(
                    ...people.map((r) => A.personCard(r, label(audiences, r.tipo_usuario)))
                );
                if (!people.length) grid.textContent = 'Nenhuma pessoa encontrada.';
                bar.counts();
            }
            grid.innerHTML = '<p>Carregando pessoas...</p>';
            retryLoad = async () => {
                rows = await api.expect(api.get('/api/users'));
                render();
            };
            await retryLoad();
        }

        function renderPublicationInfo(info, row, project = false) {
            const items = A.publicationModel.metadata(row, project);
            info.innerHTML = items.map(item => `<div class="ar-info-item">${esc(item.label)}: ${item.type === 'date' ? date(item.value) : esc(item.value)}</div>`).join('');
            info.hidden = !items.length;
        }
        async function projectDetail() {
            const id = new URLSearchParams(location.search).get('id');
            const projects = await api.expect(api.get('/api/projects'));
            let own = [];
            if (A.auth.getSessao().id_usuario) {
                try { own = await api.expect(api.get('/api/projects/my')); } catch { guard(); }
            }
            const all = [...new Map([...projects,...own].map(row => [String(row.id_projeto),row])).values()];
            const row = all.find(item => String(item.id_projeto) === id);
            if (!row) throw new Error('Projeto não encontrado ou sem acesso para esta conta.');
            const detail = $('.ar-detail'), title = $('.ar-detail-title');
            title.textContent = row.titulo;
            document.title = row.titulo;
            const crumb = document.querySelector('.ar-nav > .ar-crumbs [aria-current="page"]') || $('.ar-crumbs [aria-current="page"]');
            if (crumb) crumb.textContent = row.titulo;
            $('.ar-detail-desc').textContent = [row.responsavel_nome, label(tracks,row.eixo)].filter(Boolean).join(' · ');
            $('.ar-detail-status').textContent = 'Projeto';
            $('.ar-detail-eyebrow').textContent = row.situacao || '';
            A.noticeText.render($('.body'),row.descricao || '');
            renderPublicationInfo($('.ar-info'),row,true);
            detail.querySelectorAll('.ar-publication-media').forEach(node=>node.remove());
            if (A.noticeCover.valid(row.capa)) {
                detail.insertAdjacentHTML('afterbegin','<div class="ar-publication-media">'+A.noticeCover.markup(row.capa,'Capa: '+row.titulo)+'</div>');
                cleanups.push(A.noticeCover.enableReveal(detail.querySelector('.ar-publication-media')));
            }
            const actions = $('.ar-detail-actions');actions.replaceChildren();
            addCopyLink(actions, row, true);
            if (A.contentEditor?.canEdit('projects',row)) {
                const edit = document.createElement('button');edit.type='button';edit.className='ar-btn';edit.textContent='Editar projeto';
                edit.addEventListener('click',()=>A.contentEditor.open('projects',row,projectDetail));actions.append(edit);
            }
            const back = document.createElement('a');back.className='ar-btn';back.href='projects.html';back.textContent='Ver todos os projetos';actions.append(back);
            const related = $('#noticeRelated'), heading = document.createElement('h2');heading.textContent='Outros projetos';related.replaceChildren(heading);
            for (const item of projects.filter(item=>String(item.id_projeto)!==id).slice(0,3)) {
                const link=document.createElement('a');link.href='project.html?id='+encodeURIComponent(item.id_projeto);link.textContent=item.titulo;related.append(link);
            }
            related.hidden=related.children.length<2;
        }
        async function noticeDetail() {
            const id = document.documentElement.dataset.noticeId || new URLSearchParams(location.search).get('id');
            const title = $('.ar-detail-title');
            const desc = $('.ar-detail-desc');
            const info = $('.ar-info');
            const body = $('.body');
            const actions = $('.ar-detail-actions');
            actions.innerHTML = '';
            $('.ar-steps')?.remove();
            $$('.ar-h2')
                .slice(1)
                .forEach((el) => el.parentElement.remove());
            title.textContent = 'Carregando aviso...';
            desc.textContent = '';
            body.textContent = '';
            info.innerHTML = '';
            if (!id) {
                title.textContent = 'Selecione um aviso no mural.';
                return;
            }
            const r = await api.expect(api.get('/api/notices/' + encodeURIComponent(id)));
            if (A.noticeActions.canDelete(r)) {
                const edit = document.createElement('button');
                edit.type = 'button';
                edit.className = 'ar-btn ar-btn--secondary';
                edit.textContent = 'Editar publicação';
                A.compactAction?.(edit, 'Editar');
                edit.addEventListener('click', () => A.noticeEditor.open(r, noticeDetail));
                actions.append(edit);
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'ar-btn ar-btn--secondary';
                button.textContent = 'Excluir publicação';
                A.compactAction?.(button, 'Excluir');
                button.addEventListener('click', async () => {
                    button.disabled = true;
                    try {
                        await A.noticeActions.remove([r], () => {
                            location.href = 'notices.html';
                        });
                    } catch (e) {
                        error(e);
                    } finally {
                        button.disabled = false;
                    }
                });
                actions.append(button);
            }
            addCopyLink(actions, r);
            const detail = title.closest('.ar-detail');
            detail?.querySelector('.ar-notice-cover')?.remove();
            body.parentElement?.querySelector('.ar-publication-media')?.remove();
            /* A capa integra o banner acima do título, sem deformar a imagem. */
            detail?.parentElement?.querySelector('.ar-publication-media')?.remove();
            if (detail && A.noticeCover?.valid(r.capa))
                detail.insertAdjacentHTML('afterbegin', '<div class="ar-publication-media">' +
                    A.noticeCover.markup(r.capa, 'Capa: ' + r.titulo) + '</div>');
            const media = detail?.querySelector('.ar-publication-media');
            const coverImage = media?.querySelector('img');
            if (media) cleanups.push(A.noticeCover.enableReveal(media));
            if (coverImage) {
                const fitCover = () => {
                    if (!coverImage.naturalWidth || !coverImage.naturalHeight) return;
                    const portrait = coverImage.naturalHeight > coverImage.naturalWidth;
                    media.classList.toggle('is-portrait', portrait);
                    media.style.setProperty('--publication-image-ratio',
                        String(coverImage.naturalWidth / (coverImage.naturalHeight * .96)));
                };
                coverImage.addEventListener('load', fitCover, { once: true });
                if (coverImage.complete) fitCover();
            }
            const related = $('#noticeRelated');
            if (related) {
                api.expect(api.get('/api/notices')).then(items => {
                    if (!active || !related.isConnected) return;
                    const visible = items.filter(item => item.situacao === 'publicado' && String(item.id_aviso) !== String(r.id_aviso))
                        .sort((a,b) => Number(b.categoria === r.categoria) - Number(a.categoria === r.categoria)).slice(0,3);
                    const heading = document.createElement('h2');
                    heading.textContent = 'Outras publicações';
                    related.replaceChildren(heading);
                    for (const item of visible) {
                        const link = document.createElement('a');
                        link.href = A.noticeLinks.path(item);
                        link.textContent = item.titulo;
                        const meta = document.createElement('small');
                        meta.textContent = date(item.data_publicacao);
                        link.append(meta);
                        related.append(link);
                    }
                    related.hidden = !visible.length;
                }).catch(() => { if (active) related.hidden = true; });
            }
            title.textContent = r.titulo;
            guard();
            document.title = r.titulo;
            A.noticeText.render(desc, r.resumo);
            A.noticeText.render(body, r.descricao || r.resumo || '');
            body.style.whiteSpace = 'pre-wrap';
            $('.ar-detail-eyebrow').innerHTML =
                `<span class="ar-tag">${esc(r.referencia || label(categories, r.categoria))}</span><span class="ar-tag">${esc(A.noticeAudiences.format(r.publico_alvo))}</span>`;
            $('.ar-detail-status').textContent =
                `${r.tipo_publicacao === 'noticia' ? 'Notícia' : 'Aviso'} · ${label(noticeStatuses, r.situacao)}`;
            renderPublicationInfo(info, r);
            const crumb = document.querySelector('.ar-nav > .ar-crumbs [aria-current="page"]') || $('.ar-crumbs [aria-current="page"]');
            if (crumb) crumb.textContent = r.titulo;
            if (A.auth.estaLogado() && A.auth.getSessao().tipo_usuario !== 'externo') {
                await api.expect(api.post('/api/read-notices/' + encodeURIComponent(id)));
            }
        }

        async function dashboard() {
            if (!A.auth.exigirLogin()) return;
            /* Meu painel v3 (js/dashboard.js): mesmo ciclo de vida e mesmo cancelamento desta tela. */
            if (A.dashboard?.mount && $('#dbTodo')) {
                const painel = A.dashboard.mount({ root, api });
                cleanups.push(() => painel.dispose());
                return painel.ready;
            }
            const stats = $$('.ar-stat-value');
            const captions = $$('.ar-stat-cap');
            stats.forEach((el) => {
                el.textContent = '—';
            });
            captions.forEach((el) => {
                el.textContent = '';
            });
            const panels = $$('.ar-panel-body');
            panels.forEach((el) => {
                el.innerHTML = '<p>Carregando...</p>';
            });
            const requests = [
                '/api/read-notices/unread/count',
                '/api/tasks',
                '/api/documents/my',
                '/api/calendar',
                '/api/notices'
            ];
            const results = await Promise.allSettled(
                requests.map((path) => api.expect(api.get(path)))
            );
            results.forEach((r, i) => {
                if (r.status === 'rejected') error(r.reason);
            });
            if (results[0].status === 'fulfilled') stats[0].textContent = results[0].value.unread;
            if (results[1].status === 'fulfilled')
                stats[1].textContent = results[1].value.filter(
                    (r) => r.status !== 'concluida'
                ).length;
            if (results[2].status === 'fulfilled')
                stats[2].textContent = results[2].value.filter((r) => r.status !== 'pronto').length;
            const row = (r, href, when, calendar = false) => {
                const category = calendar ? A.calendarCategories.canonical(r.categoria) : null;
                const metadata = [
                    category ? A.calendarCategories.options[category] : '',
                    calendar
                        ? [r.local, r.hora_inicio ? String(r.hora_inicio).slice(0, 5) : '']
                              .filter(Boolean)
                              .join(' · ')
                        : r.resumo || r.descricao || ''
                ]
                    .filter(Boolean)
                    .join(' · ');
                return `<a class="ar-row ar-row--nav ar-dashboard-row"${category ? ` data-event-category="${esc(category)}"` : ''} href="${href}"><span class="ar-row-main"><div class="ar-row-title">${esc(r.titulo)}</div><div class="ar-row-meta">${esc(metadata)}</div></span><span class="ar-row-trail">${date(when)}</span></a>`;
            };
            panels[0].innerHTML =
                results[3].status === 'fulfilled'
                    ? results[3].value
                          .filter(
                              (r) =>
                                  String(r.data_fim || r.data_evento).slice(0, 10) >=
                                  new Date().toLocaleDateString('sv-SE')
                          )
                          .sort((a, b) =>
                              String(a.data_evento).localeCompare(String(b.data_evento))
                          )
                          .slice(0, 5)
                          .map((r) => row(r, 'calendar.html', r.data_evento, true))
                          .join('') || '<p>Nenhuma data próxima.</p>'
                    : '<p>Não foi possível carregar o calendário.</p>';
            panels[1].innerHTML =
                results[4].status === 'fulfilled'
                    ? results[4].value
                          .slice(0, 5)
                          .map((r) =>
                              row(
                                  r,
                                  A.noticeLinks.path(r),
                                  r.data_publicacao
                              )
                          )
                          .join('') || '<p>Nenhum aviso publicado.</p>'
                    : '<p>Não foi possível carregar os avisos.</p>';
            results.forEach((result, index) => {
                if (result.status !== 'rejected') return;
                const area = index < 3 ? stats[index]?.parentElement : panels[index - 3];
                A.connection?.offerRetry(area, dashboard, result.reason);
            });
        }

        const page = options.page || (location.pathname.startsWith('/noticias/') ? 'notice.html' : location.pathname.split('/').pop());
        const handler = {
            'notices.html': notices,
            'projects.html': projects,
            'calendar.html': calendar,
            'documents.html': documents,
            'people.html': people,
            'notice.html': noticeDetail,
            'project.html': projectDetail,
            'dashboard.html': dashboard
        }[page];
        const ready = handler
            ? handler().catch((e) => {
                  if (!active || e.name === 'AbortError') return;
                  error(e);
                  const target =
                      $('#noticesCardsGrid') ||
                      $('#gridProjetos') ||
                      $('.ar-card-grid') ||
                      $('.ar-panel-body') ||
                      $('.ar-detail-title');
                  if (target) target.innerHTML = '<p>Não foi possível carregar os dados.</p>';
                  A.connection?.offerRetry(target, retryLoad || handler, e);
              })
            : Promise.resolve();
        return { ready, dispose };
    }
    A.pages = { mount, dispose: () => currentDispose(), searchProjects };
    const boot = () => {
        if (!A.progressiveNavigation?.isLoading) mount();
    };
    if (!document.readyState || document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', boot);
    else boot();
})(window.Arcadia);
