/**
 * Portal Arcádia — interface em JavaScript sem framework
 * Baseada no sistema visual da Arcádia (IFPA Campus Belém)
 */

(function () {
    'use strict';

    var THEME_KEY = 'arcadia-theme';
    var root = document.documentElement;

    /* Catálogo de ícones SVG do portal */
    var ICONS = {
        pin: '<path d="m16 3 5 5-4 2-3 5-3-3-5 3 3-5-3-3 5-3 2-4Z M9 15l-6 6"/>',
        'external-link': '<path d="M14 3h7v7M21 3 10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
        'copy': '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
        'edit': '<path d="m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5"/>',
        'trash': '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
        'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
        'search': '<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',
        'chevron-right': '<path d="m9 18 6-6-6-6" />',
        'chevron-down': '<path d="m6 9 6 6 6-6" />',
        'arrow-right': '<path d="M5 12h14" /> <path d="m12 5 7 7-7 7" />',
        'arrow-up-right': '<path d="M7 7h10v10" /> <path d="M7 17 17 7" />',
        'calendar':
            '<path d="M8 2v3" /> <path d="M16 2v3" /> <rect x="3" y="3" width="18" height="18" rx="2" /> <path d="M3 9h18" />',
        'clock': '<circle cx="12" cy="12" r="10" /> <path d="M12 6v6l4 2" />',
        'pin': '<path d="M12 17v5" /> <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />',
        'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0" /> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />',
        'file-text':
            '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path d="M14 2v5a1 1 0 0 0 1 1h5" /> <path d="M10 9H8" /> <path d="M16 13H8" /> <path d="M16 17H8" />',
        'users':
            '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <path d="M16 3.128a4 4 0 0 1 0 7.744" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <circle cx="9" cy="7" r="4" />',
        'folder-kanban':
            '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" /> <path d="M8 10v4" /> <path d="M12 10v2" /> <path d="M16 10v6" />',
        'x': '<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',
        'check': '<path d="M20 6 9 17l-5-5" />',
        'plus': '<path d="M5 12h14" /> <path d="M12 5v14" />',
        'arrow-up-down':
            '<path d="m21 16-4 4-4-4" /> <path d="M17 20V4" /> <path d="m3 8 4-4 4 4" /> <path d="M7 4v16" />',
        'layout-grid':
            '<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',
        'columns-3':
            '<rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M5 7h2M11 7h2M17 7h2" />',
        'list': '<path d="M3 5h.01" /> <path d="M3 12h.01" /> <path d="M3 19h.01" /> <path d="M8 5h13" /> <path d="M8 12h13" /> <path d="M8 19h13" />',
        'table-2':
            '<path d="M3 9h18" /> <path d="M9 3v18" /> <rect x="3" y="3" width="18" height="18" rx="2" />',
        'flame':
            '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />',
        'sparkles':
            '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /> <path d="M20 2v4" /> <path d="M22 4h-4" /> <circle cx="4" cy="20" r="2" />',
        'log-out':
            '<path d="m16 17 5-5-5-5" /> <path d="M21 12H9" /> <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',
        'download':
            '<path d="M12 15V3" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path d="m7 10 5 5 5-5" />',
        'inbox':
            '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /> <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />',
        'graduation-cap':
            '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /> <path d="M22 10v6" /> <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />',
        'map-pin':
            '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',
        'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle cx="12" cy="7" r="4" />',
        'settings-2':
            '<path d="M14 17H5" /> <path d="M19 7h-9" /> <circle cx="17" cy="17" r="3" /> <circle cx="7" cy="7" r="3" />',
        'megaphone':
            '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /> <path d="M8 6v8" />',
        'circle-check-big':
            '<path d="M21.801 10A10 10 0 1 1 17 3.335" /> <path d="m9 11 3 3L22 4" />',
        'sun': '<circle cx="12" cy="12" r="4" /> <path d="M12 2v2" /> <path d="M12 20v2" /> <path d="m4.93 4.93 1.41 1.41" /> <path d="m17.66 17.66 1.41 1.41" /> <path d="M2 12h2" /> <path d="M20 12h2" /> <path d="m6.34 17.66-1.41 1.41" /> <path d="m19.07 4.93-1.41 1.41" />',
        'moon': '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />',
        'monitor':
            '<rect width="20" height="14" x="2" y="3" rx="2" /> <line x1="8" x2="16" y1="21" y2="21" /> <line x1="12" x2="12" y1="17" y2="21" />',
        'camera':
            '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /> <circle cx="12" cy="13" r="3" />',
        'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',
        'mail': '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /> <rect x="2" y="4" width="20" height="16" rx="2" />',
        'phone':
            '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',
        'palette':
            '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" /> <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />',
        'shield-check':
            '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" />',
        'eye': '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle cx="12" cy="12" r="3" />',
        'circle-alert':
            '<circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" />',
        'refresh-cw':
            '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /> <path d="M21 3v5h-5" /> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /> <path d="M8 16H3v5" />',
        'undo-2':
            '<path d="M9 14 4 9l5-5" /> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />'
    };

    function getIconSvg(name, size, strokeWidth) {
        size = size || 16;
        strokeWidth = strokeWidth || 2;
        var path = ICONS[name] || '';
        return (
            '<svg class="ar-icon" width="' +
            size +
            '" height="' +
            size +
            '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
            strokeWidth +
            '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            path +
            '</svg>'
        );
    }

    function renderIcons(container) {
        var scope = container || document;
        scope.querySelectorAll('[data-icon]').forEach(function (el) {
            var name = el.getAttribute('data-icon');
            var size = parseInt(el.getAttribute('data-size') || '16', 10);
            var sw = parseFloat(el.getAttribute('data-sw') || '2');
            if (name && ICONS[name]) {
                el.innerHTML = getIconSvg(name, size, sw);
            }
        });
    }

    /* Somente ações curtas e conhecidas viram ícones; os rótulos acessíveis permanecem. */
    function compactAction(node, label) {
        var icons = { 'Editar':'edit', 'Excluir':'trash', 'Baixar':'download', 'Baixar material':'download', 'Baixar documento':'download', 'Compartilhar local':'share', 'Abrir link':'external-link', 'Copiar link':'copy' };
        var name = icons[label];
        if (!name) return node;
        node.classList.remove('ar-btn', 'ar-btn--ghost', 'ar-btn--secondary');
        node.classList.add('ar-iconbtn', 'ar-compact-action');
        node.title = label;
        if (!node.getAttribute('aria-label')) node.setAttribute('aria-label', label);
        node.innerHTML = getIconSvg(name, 18, 1.8);
        return node;
    }

    function applyTheme(mode) {
        var dark = false;
        try {
            if (mode) localStorage.setItem(THEME_KEY, mode);
            else mode = localStorage.getItem(THEME_KEY) || 'light';
        } catch (e) {
            mode = mode || 'light';
        }

        if (mode === 'auto') {
            dark = !!(
                window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
            );
        } else {
            dark = mode === 'dark';
        }

        root.setAttribute('data-theme', dark ? 'dark' : 'light');
        root.setAttribute('data-theme-mode', mode);
        return mode;
    }

    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
            var curMode = 'light';
            try {
                curMode = localStorage.getItem(THEME_KEY) || 'light';
            } catch (e) {}
            if (curMode === 'auto') {
                applyTheme('auto');
            }
        });
    }
    window.addEventListener('storage', function (event) {
        if (event.key === THEME_KEY || event.key === null) applyTheme();
    });

    function applyAccent(tone) {
        if (tone) {
            root.setAttribute('data-accent', tone);
            try {
                localStorage.setItem(THEME_KEY + '-accent', tone);
            } catch (e) {}
        }
        return tone;
    }

    function applyTextSize(size) {
        if (size == null) {
            try {
                size = localStorage.getItem(THEME_KEY + '-text') || 'default';
            } catch (e) {
                size = 'default';
            }
        } else {
            try {
                localStorage.setItem(THEME_KEY + '-text', size);
            } catch (e) {}
        }
        if (size === 'large') root.setAttribute('data-text', 'large');
        else root.removeAttribute('data-text');
        return size;
    }

    function applyMotion(reduced) {
        if (reduced == null) {
            try {
                reduced = localStorage.getItem(THEME_KEY + '-motion') === 'reduced';
            } catch (e) {
                reduced = false;
            }
        } else {
            try {
                localStorage.setItem(THEME_KEY + '-motion', reduced ? 'reduced' : 'full');
            } catch (e) {}
        }
        if (reduced) root.setAttribute('data-motion', 'reduced');
        else root.removeAttribute('data-motion');
        return !!reduced;
    }

    /* Mensagens temporárias de notificação */
    var toastTimeout = null;
    function showToast(message, actionLabel, onAction, duration) {
        if (window.Arcadia.connection?.isUnavailable?.() && /conectar|sem conexão/i.test(message))
            return;
        duration = duration || 5000;
        var existing = document.getElementById('ar-toast-global');
        if (existing) existing.remove();
        if (toastTimeout) clearTimeout(toastTimeout);

        var dock = document.getElementById('ar-toast-dock');
        if (!dock) {
            dock = document.createElement('div');
            dock.id = 'ar-toast-dock';
            dock.className = 'ar-toast-dock';
            document.body.appendChild(dock);
        }

        var toast = document.createElement('div');
        toast.id = 'ar-toast-global';
        toast.className = 'ar-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.style.pointerEvents = 'auto';

        var html = getIconSvg('check', 16) + '<span class="ar-toast-msg">' + message + '</span>';
        if (actionLabel && onAction) {
            html +=
                '<button type="button" class="ar-toast-action" id="ar-toast-action-btn">' +
                actionLabel +
                '</button>';
        }
        html +=
            '<button type="button" class="ar-iconbtn ar-iconbtn--sm" aria-label="Fechar notificação" id="ar-toast-close-btn">' +
            getIconSvg('x', 14) +
            '</button>';
        toast.innerHTML = html;

        dock.appendChild(toast);

        if (actionLabel && onAction) {
            var actionBtn = toast.querySelector('#ar-toast-action-btn');
            if (actionBtn) {
                actionBtn.addEventListener('click', function () {
                    onAction();
                    toast.remove();
                    if (toastTimeout) clearTimeout(toastTimeout);
                });
            }
        }

        var closeBtn = toast.querySelector('#ar-toast-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', function () {
                toast.remove();
                if (toastTimeout) clearTimeout(toastTimeout);
            });
        }

        toastTimeout = setTimeout(function () {
            if (toast.parentNode) toast.remove();
        }, duration);
    }

    function openDialog(modalEl) {
        if (!modalEl) return;
        if (window.Arcadia.dialogShell) {
            window.Arcadia.dialogShell.openOverlay(modalEl);
            return;
        }
        modalEl.style.display = 'grid';
        var input = modalEl.querySelector('input, textarea, button:not([data-close-dialog])');
        if (input)
            setTimeout(function () {
                input.focus();
            }, 50);
    }

    function closeDialog(modalEl) {
        if (!modalEl) return;
        if (window.Arcadia.dialogShell) {
            window.Arcadia.dialogShell.closeOverlay(modalEl);
            return;
        }
        modalEl.style.display = 'none';
    }

    document.addEventListener('click', function (e) {
        if (window.Arcadia.dialogShell && e.target.closest('.ar-scrim[data-shell-overlay]')) return;
        if (e.target.classList && e.target.classList.contains('ar-scrim')) {
            e.target.style.display = 'none';
        }
        var closeBtn = e.target.closest('[data-close-dialog]');
        if (closeBtn) {
            var scrim = closeBtn.closest('.ar-scrim');
            if (scrim) scrim.style.display = 'none';
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (window.Arcadia.dialogShell) return;
            document.querySelectorAll('.ar-scrim').forEach(function (scrim) {
                if (scrim.style.display !== 'none') {
                    scrim.style.display = 'none';
                }
            });
        }
    });

    /* Destinos da busca rápida (Ctrl+K / ⌘K) */
    var PALETTE_DATA = [
        {
            type: 'Campus',
            title: 'Mapa do campus',
            meta: 'Blocos e espaços · IFPA Belém',
            href: 'campus-map.html',
            icon: 'search'
        },
        {
            type: 'Notices',
            title: 'Notícias e avisos',
            meta: 'Mural acadêmico',
            href: 'notices.html',
            icon: 'bell'
        },
        {
            type: 'Tasks',
            title: 'Tarefas',
            meta: 'Tarefas pessoais',
            href: 'tasks.html',
            icon: 'check'
        },
        {
            type: 'Documents',
            title: 'Documentos',
            meta: 'Solicitações pessoais',
            href: 'documents.html',
            icon: 'file-text'
        },
        {
            type: 'Projects',
            title: 'Projetos',
            meta: 'Projetos aprovados',
            href: 'projects.html',
            icon: 'folder-kanban'
        },
        {
            type: 'People',
            title: 'Pessoas',
            meta: 'Comunidade do campus · Contatos compartilhados',
            href: 'people.html',
            icon: 'users'
        },
        {
            type: 'Calendar',
            title: 'Calendário',
            meta: 'Datas e eventos',
            href: 'calendar.html',
            icon: 'calendar'
        }
    ];

    var SCOPE_LABELS = {
        Notices: 'Notícias e avisos',
        Tasks: 'Tarefas',
        Documents: 'Documentos',
        Projects: 'Projetos',
        Calendar: 'Calendário',
        People: 'Pessoas'
    };

    function buildCommandPalette() {
        var scrim = document.getElementById('ar-command-palette-scrim');
        if (scrim) return scrim;

        scrim = document.createElement('div');
        scrim.id = 'ar-command-palette-scrim';
        scrim.className = 'ar-scrim';
        scrim.style.cssText =
            'display:none; align-items:flex-start; padding-top:80px; z-index:100;';

        scrim.innerHTML =
            '<div class="ar-pal" role="dialog" aria-label="Pesquisar no Arcádia">' +
            '<div class="ar-pal-top">' +
            '<label class="ar-search" style="width:100%">' +
            getIconSvg('search', 16) +
            '<span class="ar-sr">Pesquisar no Arcádia</span>' +
            '<input type="search" id="ar-pal-input" placeholder="Pesquisar pessoas, projetos, avisos e eventos..." autocomplete="off">' +
            '<kbd class="ar-kbd">Esc</kbd>' +
            '</label>' +
            '<p class="ar-pal-hint">Pesquise conteúdos e pessoas aos quais sua conta tem acesso.</p>' +
            '<div class="ar-chipbar" id="ar-pal-scopes" role="group" aria-label="Seções da busca">' +
            '<button type="button" class="ar-chip" aria-pressed="true" data-scope="All">Todos</button>' +
            '<button type="button" class="ar-chip" aria-pressed="false" data-scope="Notices">Notícias e avisos</button>' +
            '<button type="button" class="ar-chip" aria-pressed="false" data-scope="Tasks">Tarefas</button>' +
            '<button type="button" class="ar-chip" aria-pressed="false" data-scope="Documents">Documentos</button>' +
            '<button type="button" class="ar-chip" aria-pressed="false" data-scope="Projects">Projetos</button>' +
            (session().tipo_usuario === 'externo' ? '' : '<button type="button" class="ar-chip" aria-pressed="false" data-scope="People">Pessoas</button>') +
            '<button type="button" class="ar-chip" aria-pressed="false" data-scope="Calendar">Calendário</button>' +
            '</div>' +
            '</div>' +
            '<div class="ar-pal-body">' +
            '<div class="ar-pal-list" id="ar-pal-results" role="listbox"></div>' +
            '<div class="ar-pal-preview" id="ar-pal-preview">' +
            '<div class="ar-field-label" style="color:var(--on-field)" id="ar-pal-prev-eyebrow">Notícias e avisos</div>' +
            '<h4 id="ar-pal-prev-title">Selecione um item</h4>' +
            '<p id="ar-pal-prev-meta" style="margin-top:4px;">Use as setas para navegar</p>' +
            '<p id="ar-pal-prev-desc" style="margin-top:8px;"></p>' +
            '<span class="ar-pal-keys">' +
            '<kbd class="ar-kbd">Enter</kbd> abrir ' +
            '<kbd class="ar-kbd">↑ ↓</kbd> navegar' +
            '</span>' +
            '</div>' +
            '</div>' +
            '</div>';

        document.body.appendChild(scrim);

        var input = scrim.querySelector('#ar-pal-input');
        var resultsEl = scrim.querySelector('#ar-pal-results');
        var prevEyebrow = scrim.querySelector('#ar-pal-prev-eyebrow');
        var prevTitle = scrim.querySelector('#ar-pal-prev-title');
        var prevMeta = scrim.querySelector('#ar-pal-prev-meta');
        var prevDesc = scrim.querySelector('#ar-pal-prev-desc');
        var activeScope = 'All';
        var activeIndex = 0;
        var filteredItems = [];
        var contentItems = [], loadGeneration = 0, busySearch = false;
        var searchStatus = document.createElement('p');
        searchStatus.className = 'ar-pal-hint';searchStatus.setAttribute('role','status');
        resultsEl.before(searchStatus);
        var retrySearch = document.createElement('button');retrySearch.type='button';retrySearch.className='ar-btn';retrySearch.textContent='Tentar novamente';retrySearch.hidden=true;
        resultsEl.before(retrySearch);
        const session = () => window.Arcadia.auth?.getSessao?.() || {};
        const owner = () => JSON.stringify([session().id_usuario,session().tipo_usuario,window.Arcadia.auth?.estaLogado?.() || false]);
        scrim.loadSearch = async function () {
            const request = ++loadGeneration, originalOwner = owner();
            contentItems = [];busySearch = true;retrySearch.hidden = true;
            searchStatus.textContent='Carregando conteúdos pesquisáveis…';renderResults();
            try {
                const data = await window.Arcadia.globalSearch.load(window.Arcadia.api,window.Arcadia.auth?.estaLogado?.() || false,session().tipo_usuario === 'externo');
                if (request !== loadGeneration || owner() !== originalOwner) return;
                contentItems = data.items;
                searchStatus.textContent = data.failed.length ? 'Algumas áreas não puderam ser consultadas. Os demais resultados estão disponíveis.' : '';
                retrySearch.hidden = !data.failed.length;
            } catch {
                if (request === loadGeneration) {searchStatus.textContent='Não foi possível carregar os conteúdos. Tente novamente.';retrySearch.hidden=false;}
            } finally {
                if (request === loadGeneration) {busySearch=false;renderResults();}
            }
        };
        retrySearch.addEventListener('click',()=>scrim.loadSearch());
        window.addEventListener('storage', event => {
            if (event.key === 'arcadiaSessao' || event.key === 'arcadiaToken' || event.key === null) { ++loadGeneration;contentItems=[];renderResults(); }
        });
        const escapeResult = text => String(text || '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));


        function updatePreview(item) {
            if (!item) {
                prevEyebrow.textContent = '';
                prevTitle.textContent = 'Nenhum item selecionado';
                prevMeta.textContent = '';
                prevDesc.textContent = '';
                return;
            }
            prevEyebrow.textContent = SCOPE_LABELS[item.type] || item.type;
            prevTitle.textContent = item.title;
            prevMeta.textContent = item.meta || '';
            prevDesc.textContent = window.Arcadia.globalSearch.plain(item.desc || '');
        }

        function renderResults() {
            var q = input.value.trim().toLowerCase();
            var items = [...PALETTE_DATA, ...contentItems];
            if (session().tipo_usuario === 'externo') items = items.filter(item => item.type !== 'People');
            filteredItems = window.Arcadia.globalSearch.match(items, q, activeScope);

            if (filteredItems.length === 0) {
                resultsEl.innerHTML =
                    '<div class="ar-empty ar-empty--compact">' +
                    '<span class="ar-empty-icon">' +
                    getIconSvg('search', 22) +
                    '</span>' +
                    '<div class="ar-empty-title">' + (busySearch ? 'Pesquisando…' : 'Nenhum resultado encontrado') + '</div>' +
                    '<p class="ar-empty-desc">Confira o texto ou busque outra palavra. Consulte eventos anteriores no Calendário.</p>' +
                    '</div>';
                updatePreview(null);
                return;
            }

            if (activeIndex >= filteredItems.length) activeIndex = 0;

            var groups = {};
            filteredItems.forEach(function (it, idx) {
                if (!groups[it.type]) groups[it.type] = [];
                groups[it.type].push({ item: it, index: idx });
            });

            var html = '';
            Object.keys(groups).forEach(function (grp) {
                html += '<div class="ar-pal-group">' + (SCOPE_LABELS[grp] || grp) + '</div>';
                groups[grp].forEach(function (pair) {
                    var sel = pair.index === activeIndex;
                    html +=
                        '<div class="ar-pal-item" role="option" tabIndex="0" data-idx="' +
                        pair.index +
                        '" aria-selected="' +
                        (sel ? 'true' : 'false') +
                        '">' +
                        getIconSvg(pair.item.icon || 'bell', 16) +
                        '<div style="min-width:0; flex:1;">' +
                        '<b>' +
                        escapeResult(pair.item.title) +
                        '</b>' +
                        '<small style="display:block; color:var(--ink-muted); font-size:12px;">' +
                        escapeResult(pair.item.meta) +
                        '</small>' +
                        '</div>' +
                        '</div>';
                });
            });

            resultsEl.innerHTML = html;
            updatePreview(filteredItems[activeIndex]);

            resultsEl.querySelectorAll('.ar-pal-item').forEach(function (el) {
                el.addEventListener('click', function () {
                    var idx = parseInt(el.getAttribute('data-idx'), 10);
                    var it = filteredItems[idx];
                    if (it && it.href) window.location.href = it.href;
                });
            });
        }

        input.addEventListener('input', function () {
            activeIndex = 0;
            renderResults();
        });

        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (filteredItems.length > 0) {
                    activeIndex = (activeIndex + 1) % filteredItems.length;
                    renderResults();
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (filteredItems.length > 0) {
                    activeIndex = (activeIndex - 1 + filteredItems.length) % filteredItems.length;
                    renderResults();
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredItems[activeIndex] && filteredItems[activeIndex].href) {
                    window.location.href = filteredItems[activeIndex].href;
                }
            }
        });

        scrim.querySelectorAll('#ar-pal-scopes button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                scrim.querySelectorAll('#ar-pal-scopes button').forEach(function (b) {
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.setAttribute('aria-pressed', 'true');
                activeScope = btn.getAttribute('data-scope');
                activeIndex = 0;
                renderResults();
            });
        });

        renderResults();
        return scrim;
    }

    function openCommandPalette() {
        var scrim = buildCommandPalette();
        if (window.Arcadia.dialogShell) window.Arcadia.dialogShell.openOverlay(scrim);
        else scrim.style.display = 'grid';
        var input = scrim.querySelector('#ar-pal-input');
        if (input) {
            input.value = '';
            input.dispatchEvent(new Event('input', { bubbles:true }));
            scrim.loadSearch?.();
            setTimeout(function () {
                input.focus();
            }, 50);
        }
    }

    document.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openCommandPalette();
        }
    });

    function updateUserAvatar(foto, userName, userInitials) {
        if (!userName) {
            try {
                var s = JSON.parse(localStorage.getItem('arcadiaSessao') || '{}');
                userName = s.nome || 'Usuário';
            } catch (e) {
                userName = 'Usuário';
            }
        }
        if (!userInitials) {
            userInitials =
                userName
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map(function (w) {
                        return w[0];
                    })
                    .join('')
                    .toUpperCase() || 'ST';
        }

        document.querySelectorAll('.ar-user .ar-avatar').forEach(function (el) {
            if (foto) {
                var img = document.createElement('img');
                img.src = foto;
                img.alt = userName;
                img.className = 'ar-avatar-img';
                el.replaceChildren(img);
            } else {
                el.textContent = userInitials;
            }
        });
    }

    function hydrateTopNav() {
        var A = window.Arcadia;
        var sessao = (A.auth && A.auth.getSessao()) || {};
        if (sessao.tipo_usuario === 'externo') {
            document
                .querySelectorAll(
                    '.ar-nav-end a[href="settings.html"], .ar-topbar a[href="settings.html"]'
                )
                .forEach(function (link) {
                    link.href = 'community-settings.html';
                });
        }

        var hasValidSession = Boolean(
            sessao.id_usuario ||
                sessao.tipo_usuario === 'externo' ||
                (A.auth && A.auth.estaLogado()) ||
                (A.token && A.token.get())
        );

        document.querySelectorAll('[data-shell-user]').forEach(function (node) {
            node.hidden = !hasValidSession;
        });
        document.querySelectorAll('[data-shell-signin]').forEach(function (node) {
            node.hidden = hasValidSession;
        });
        if (!hasValidSession) {
            document.querySelectorAll('[data-logout], [data-sign-out]').forEach(function (button) {
                button.hidden = true;
            });
            document
                .querySelectorAll('.ar-topbar a[href="settings.html"]')
                .forEach(function (link) {
                    link.href = 'login.html';
                });
        }
        var userName = A.formatPersonName
            ? A.formatPersonName(sessao.nome) || 'Visitante'
            : sessao.nome || 'Visitante';
        var userRole = sessao.is_admin
            ? 'Administrador'
            : sessao.vinculo || (A.auth ? A.auth.paraVinculo(sessao.tipo_usuario) : 'Usuário');
        var userInitials =
            userName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map(function (w) {
                    return w[0];
                })
                .join('')
                .toUpperCase() || 'US';

        document.querySelectorAll('.ar-user-name').forEach(function (el) {
            el.textContent = A.firstPersonName?.(sessao.nome) || userName.split(/\s+/)[0];
        });
        document.querySelectorAll('.ar-nav .ar-user').forEach(function (link) {
            link.setAttribute('aria-label', 'Meu perfil');
            link.title = 'Meu perfil';
        });
        document.querySelectorAll('.ar-user-role').forEach(function (el) {
            el.textContent = userRole;
        });
        updateUserAvatar(sessao.foto, userName, userInitials);
        if (hasValidSession && A.api && A.token?.get()) {
            var nameToken = A.token.get();
            A.api
                .get(sessao.tipo_usuario === 'externo' ? '/api/external/nomes' : '/api/auth/nomes')
                .then(function (response) {
                    if (!response.ok || A.token.get() !== nameToken) return;
                    var identity = response.data;
                    var display = identity.nome_exibicao || identity.nome;
                    display = A.formatPersonName?.(display) || display;
                    if (!display) return;
                    document.querySelectorAll('.ar-user-name').forEach(function (node) {
                        node.textContent =
                            A.firstPersonName?.(display) || display.split(/\s+/)[0];
                    });
                    var greeting = document.getElementById('painelUserGreeting');
                    if (greeting) greeting.textContent = A.firstPersonName?.(display) || display.split(/\s+/)[0];
                    updateUserAvatar(sessao.foto, display);
                })
                .catch(function () {});
        }
        if (
            sessao.is_admin &&
            sessao.tipo_usuario !== 'externo' &&
            !document.getElementById('adminAccess')
        ) {
            var end =
                document.querySelector('.ar-navpill') || document.querySelector('.ar-nav-end');
            if (end) {
                var access = document.createElement('a');
                access.id = 'adminAccess';
                access.href = 'admin.html';
                access.className = 'ar-btn ar-btn--sm';
                access.textContent = 'Administração';
                end.append(access);
            }
        }

        if (sessao.nome) {
            var primeiroNome = userName.split(' ')[0];
            var greetingEl = document.getElementById('painelUserGreeting');
            if (greetingEl) greetingEl.textContent = primeiroNome;
            var titleEl = document.querySelector('.portal-titulo');
            if (titleEl) titleEl.textContent = 'Bem-vindo(a), ' + primeiroNome;
        }

        /* Atualiza o perfil com os dados mais recentes do backend */
        var currentUserId = sessao.id_usuario || sessao.id;
        var userToken = A.token && A.token.get();
        var ehGoogleOuLocal =
            sessao.provider === 'Google' ||
            (userToken &&
                (userToken.indexOf('google-') === 0 || userToken.indexOf('local-') === 0));
        if (A.api && userToken && currentUserId && !ehGoogleOuLocal) {
            A.api
                .get('/api/users/' + currentUserId)
                .then(function (r) {
                    var userData = r.ok && r.data && (r.data.user || r.data);
                    if (userData && (userData.id_usuario || userData.id)) {
                        var updated = Object.assign({}, sessao, userData);
                        if (A.auth && updated.tipo_usuario) {
                            updated.vinculo = A.auth.paraVinculo(updated.tipo_usuario);
                        }
                        localStorage.setItem('arcadiaSessao', JSON.stringify(updated));
                        if (updated.foto !== sessao.foto) {
                            updateUserAvatar(updated.foto, updated.nome);
                        }
                    }
                })
                .catch(function () {});
        }

        document.querySelectorAll('[data-search-trigger]').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                openCommandPalette();
            });
        });
        /* Logout: tratado pelo auth.js ([data-logout] e [data-sign-out]) */
    }

    function styleViewSwitcher(seg) {
        if (seg.dataset.viewSwitcherReady) return;
        seg.dataset.viewSwitcherReady = 'true';
        seg.classList.add('ar-seg');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', 'Modo de exibição');
        var modes = {
            cards: [0, 'layout-grid', 'Cards'],
            status: [3, 'columns-3', 'Situação'],
            board: [0, 'layout-grid', 'Cards'],
            quadro: [0, 'layout-grid', 'Cards'],
            table: [1, 'table-2', 'Tabela'],
            tabela: [1, 'table-2', 'Tabela'],
            list: [2, 'list', 'Lista'],
            lista: [2, 'list', 'Lista'],
            month: [0, 'calendar', 'Mês']
        };
        var buttons = Array.from(seg.querySelectorAll('button'));
        if (seg.hasAttribute('data-notice-views')) {
            modes.lista = [0, 'layout-grid', 'Cards'];
            modes.compacta = [2, 'list', 'Lista'];
            modes.quadro = [3, 'columns-3', 'Situação'];
        }
        if (seg.hasAttribute('data-task-views')) {
            modes.list = [0, 'layout-grid', 'Cards'];
            modes.compacta = [2, 'list', 'Lista'];
            modes.board = [3, 'columns-3', 'Situação'];
        }
        buttons.sort(function (a, b) {
            return (
                (modes[a.dataset.view || a.dataset.mode || a.dataset.libraryView]?.[0] ?? 9) -
                (modes[b.dataset.view || b.dataset.mode || b.dataset.libraryView]?.[0] ?? 9)
            );
        });
        buttons.forEach(function (button) {
            var mode =
                modes[button.dataset.view || button.dataset.mode || button.dataset.libraryView];
            if (mode) {
                button.innerHTML = getIconSvg(mode[1], 16) + '<span>' + mode[2] + '</span>';
                button.querySelector('svg')?.setAttribute('aria-hidden', 'true');
            }
            button.type = 'button';
            seg.append(button);
            button.addEventListener('keydown', function (event) {
                var index = buttons.indexOf(button),
                    target;
                if (event.key === 'ArrowRight') target = buttons[(index + 1) % buttons.length];
                if (event.key === 'ArrowLeft')
                    target = buttons[(index + buttons.length - 1) % buttons.length];
                if (event.key === 'Home') target = buttons[0];
                if (event.key === 'End') target = buttons[buttons.length - 1];
                if (!target) return;
                event.preventDefault();
                target.click();
                target.focus();
            });
        });
    }

    function setupViewToolbar(root) {
        const scope = root || document;
        scope.querySelectorAll('.ar-library-views').forEach(styleViewSwitcher);
        var picker = document.getElementById('calendarViewMode');
        if (picker) {
            var group = document.createElement('div');
            group.className = 'ar-calendar-view-picker';
            Array.from(picker.options).forEach(function (option) {
                var button = document.createElement('button');
                button.dataset.view = option.value;
                button.setAttribute('aria-pressed', String(picker.value === option.value));
                button.addEventListener('click', function () {
                    picker.value = option.value;
                    picker.dispatchEvent(new Event('change', { bubbles: true }));
                    group.querySelectorAll('button').forEach(function (item) {
                        item.setAttribute('aria-pressed', String(item === button));
                    });
                });
                group.append(button);
            });
            picker.closest('label').hidden = true;
            picker.closest('label').before(group);
            styleViewSwitcher(group);
        }
        scope.querySelectorAll('.ar-toolbar .ar-seg').forEach(function (seg) {
            styleViewSwitcher(seg);
            var buttons = seg.querySelectorAll('button');
            var preference = seg.hasAttribute('data-notice-views')
                ? 'arcadia-view:notices'
                : seg.hasAttribute('data-task-views')
                  ? 'arcadia-view:tasks'
                  : null;
            buttons.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    buttons.forEach(function (b) {
                        b.setAttribute('aria-pressed', 'false');
                    });
                    btn.setAttribute('aria-pressed', 'true');
                    var view =
                        btn.getAttribute('data-view') || btn.textContent.trim().toLowerCase();
                    if (preference)
                        try {
                            localStorage.setItem(preference, view);
                        } catch {}

                    var container = scope.querySelector('#view-container');
                    if (!container) return;

                    container.querySelectorAll('[data-view-panel]').forEach(function (panel) {
                        if (panel.getAttribute('data-view-panel') === view) {
                            panel.style.display = 'block';
                        } else {
                            panel.style.display = 'none';
                        }
                    });
                });
            });
            if (preference)
                try {
                    var saved = localStorage.getItem(preference);
                    var selected = Array.from(buttons).find(
                        (button) => button.getAttribute('data-view') === saved
                    );
                    if (selected) selected.click();
                } catch {}
        });
    }

    function setupContentShortcut(root) {
        const title = (root || document).querySelector('h1');
        if (!title || !document.querySelector('.ar-nav')) return;
        if (!title.id) title.id = 'arPageTitle';
        let shortcut = document.querySelector('.ar-content-shortcut');
        if (!shortcut && document.querySelector('.ar-community-skip')) return;
        if (!shortcut) {
            shortcut = document.createElement('a');
            shortcut.className = 'ar-content-shortcut';
            shortcut.textContent = 'Ir para o conteúdo';
            document.body.prepend(shortcut);
        }
        shortcut.href = '#' + title.id;
        title.tabIndex = -1;
    }

    document.addEventListener('DOMContentLoaded', function () {
        renderIcons();
        hydrateTopNav();
        setupViewToolbar();
        setupContentShortcut();
        const topbar = document.querySelector('.ar-nav');
        if (topbar && window.addEventListener) {
            const updateSurface = function () {
                topbar.setAttribute('data-scrolled', String(window.scrollY > 20));
            };
            updateSurface();
            window.addEventListener('scroll', updateSurface, { passive: true });
        }
    });

    window.Arcadia = Object.assign(window.Arcadia || {}, {
        applyTheme: applyTheme,
        applyAccent: applyAccent,
        applyTextSize: applyTextSize,
        applyMotion: applyMotion,
        getIconSvg: getIconSvg,
        compactAction: compactAction,
        renderIcons: renderIcons,
        showToast: showToast,
        openDialog: openDialog,
        closeDialog: closeDialog,
        openCommandPalette: openCommandPalette,
        updateUserAvatar: updateUserAvatar,
        hydrateTopNav: hydrateTopNav,
        styleViewSwitcher: styleViewSwitcher,
        hydratePage: function (root) {
            window.Arcadia.pageHelp?.mount(root);
            setupContentShortcut(root);
            renderIcons(root);
            setupViewToolbar(root);
            const greeting = root.querySelector('#painelUserGreeting');
            const person = window.Arcadia.auth?.getSessao()?.nome;
            if (greeting && person)
                greeting.textContent = (window.Arcadia.formatPersonName?.(person) || person).split(
                    ' '
                )[0];
        }
    });
})();
