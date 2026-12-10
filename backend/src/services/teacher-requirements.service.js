const db = require('../config/database');
function fail(status, message) {
    throw Object.assign(new Error(message), { status });
}
function id(value) {
    if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value)))
        fail(400, 'Identificador inválido.');
    return Number(value);
}
function text(value, max, label) {
    if (
        typeof value !== 'string' ||
        !value.trim() ||
        value.trim().length > max ||
        /[\x00-\x1f\x7f]/.test(value)
    )
        fail(400, `${label} inválido.`);
    return value.trim();
}
function fields(body, type = 'docente') {
    if (!['docente', 'servidor', 'discente'].includes(type))
        fail(400, 'Vínculo solicitado inválido.');
    const usernameOptional = type === 'servidor' && (body.nome_usuario == null || (typeof body.nome_usuario === 'string' && !body.nome_usuario.trim()));
    const name = usernameOptional ? '' : text(body.nome_usuario, 40, 'Nome de usuário').toLowerCase();
    if (name && !/^[a-z0-9][a-z0-9._-]{2,39}$/.test(name))
        fail(400, 'Use de 3 a 40 letras, números, ponto, hífen ou sublinhado no nome de usuário.');
    if (type === 'discente') {
        try {
            id(body.id_curso);
            id(body.etapa_atual);
        } catch {
            fail(400, 'Selecione um curso e sua etapa atual, em semestre ou ano.');
        }
    }
    return {
        matricula: text(body.matricula, 30, 'Matrícula'),
        nome_usuario: name,
        formacao:
            type === 'discente'
                ? ''
                : type === 'servidor' &&
                    (body.formacao == null ||
                        (typeof body.formacao === 'string' && !body.formacao.trim()))
                  ? ''
                  : text(body.formacao, 300, 'Formação'),
        tipo_solicitado: type,
        id_curso: type === 'discente' ? id(body.id_curso) : null,
        etapa_atual: type === 'discente' ? id(body.etapa_atual) : null,
        curso_informado: null
    };
}
async function courseDetails(c, details) {
    if (details.tipo_solicitado !== 'discente') return details;
    let courses;
    try {
        [courses] = await c.execute(
            'SELECT id_curso,nome,ativo,regime_etapas,total_etapas FROM cursos WHERE id_curso = ?',
            [details.id_curso]
        );
    } catch (error) {
        if (error.code === 'ER_BAD_FIELD_ERROR')
            fail(503, 'A equipe precisa configurar os cursos e suas etapas no banco.');
        throw error;
    }
    const course = require('./course-duration.service').enrich(courses[0]);
    if (!course || ![1, true].includes(course.ativo)) fail(400, 'Selecione um curso ativo válido.');
    const maximumStage = require('./course-duration.service').stageLimit(course);
    if (!maximumStage) fail(409, 'A equipe precisa configurar o regime e o número de etapas deste curso.');
    if (details.etapa_atual > maximumStage)
        fail(400, 'Selecione uma etapa válida para o curso.');
    return {
        ...details,
        curso_informado: `${course.nome} · ${details.etapa_atual}º ${(course.regime_referencia || course.regime_etapas) === 'anual' ? 'ano' : 'semestre'}`
    };
}
async function insertRequest(c, external, details, profile) {
    const f = await courseDetails(c, fields(details, details.tipo_solicitado || 'docente'));
    const student = f.tipo_solicitado === 'discente';
    let result;
    try {
        [result] = await c.execute(
            `INSERT INTO docente_requisitos (id_externo,nome,email,matricula,nome_usuario,formacao,tipo_solicitado,curso_informado,origem_solicitacao${student ? ',id_curso,etapa_atual' : ''}) VALUES (?,?,?,?,?,?,?,?,?${student ? ',?,?' : ''})`,
            [
                external,
                text(profile.nome, 100, 'Nome'),
                profile.email,
                f.matricula,
                f.nome_usuario,
                f.formacao,
                f.tipo_solicitado,
                f.curso_informado,
                details.origem_solicitacao === 'configuracoes' ? 'configuracoes' : 'cadastro',
                ...(student ? [f.id_curso, f.etapa_atual] : [])
            ]
        );
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY')
            fail(409, 'Nome de usuário já vinculado a outra solicitação. Escolha outro.');
        throw error;
    }
    return result;
}
function createRequirements(database = db) {
    async function transaction(action) {
        const c = await database.getConnection();
        try {
            await c.beginTransaction();
            await require('./email-verification.service').lock(c);
            const result = await action(c);
            await c.commit();
            return result;
        } catch (e) {
            await c.rollback();
            throw e;
        } finally {
            c.release();
        }
    }
    async function external(c, key, lock = false) {
        const [rows] = await c.execute(
            'SELECT * FROM publico_externo WHERE id_externo=?' + (lock ? ' FOR UPDATE' : ''),
            [id(key)]
        );
        if (!rows[0] || rows[0].situacao !== 'ativo') fail(403, 'Conta externa indisponível.');
        return rows[0];
    }
    async function admin(c, key) {
        const [rows] = await c.execute(
            'SELECT id_usuario,is_admin,situacao FROM usuarios WHERE id_usuario=? FOR UPDATE',
            [id(key)]
        );
        if (!rows[0] || rows[0].situacao !== 'ativo' || ![1, true].includes(rows[0].is_admin))
            fail(403, 'Somente administradores avaliam Requisitos.');
    }
    async function own(key) {
        const profile = await external(database, key);
        const [rows] = await database.execute(
            'SELECT * FROM docente_requisitos WHERE id_externo=?',
            [id(key)]
        );
        const intent = requestedType(profile, rows[0]);
        return {
            profile: { nome: profile.nome, email: profile.email },
            request: rows[0] || null,
            can_request: !!intent,
            can_start_change: true,
            tipo_solicitado: intent
        };
    }
    function requestedType(profile, request) {
        if (request?.origem_solicitacao === 'configuracoes') {
            if (!['docente', 'servidor', 'discente'].includes(request.tipo_solicitado))
                fail(409, 'Vínculo do pedido inválido.');
            return request.tipo_solicitado;
        }
        const stored = profile.intencao_cadastro;
        if (['discente', 'docente', 'servidor'].includes(stored)) {
            if (request && (request.tipo_solicitado || 'docente') !== stored)
                fail(409, 'O vínculo do pedido precisa de revisão administrativa.');
            return stored;
        }
        /* Legado: somente um pedido realmente existente comprova a intencao anterior. */
        return request ? request.tipo_solicitado || 'docente' : null;
    }
    async function submit(key, body, explicitChange = false) {
        const { notifyRequirement } = require('./email.service');
        const { notify, ...response } = await transaction(async (c) => {
            const profile = await external(c, key, true);
            const [rows] = await c.execute(
                'SELECT * FROM docente_requisitos WHERE id_externo=? FOR UPDATE',
                [id(key)]
            );
            let type = requestedType(profile, rows[0]);
            if (explicitChange) {
                if (!['docente', 'servidor', 'discente'].includes(body.tipo_solicitado))
                    fail(400, 'Escolha o vínculo solicitado.');
                if (rows[0]?.estado === 'pendente' && type !== body.tipo_solicitado)
                    fail(409, 'Já existe um pedido pendente de outro vínculo. Aguarde a análise.');
                type = body.tipo_solicitado;
            }
            if (!type)
                fail(
                    403,
                    'Esta conta foi criada como Comunidade externa e não solicita vínculo institucional.'
                );
            const details = await courseDetails(c, fields(body, type));
            if (rows[0]?.estado === 'aprovado')
                fail(409, 'Solicitação já aprovada. Entre novamente.');
            if (rows[0]) {
                await c.execute(
                    `UPDATE docente_requisitos SET nome=?,email=?,matricula=?,nome_usuario=?,formacao=?,tipo_solicitado=?,curso_informado=?,origem_solicitacao=?,estado='pendente',versao=versao+1,justificativa=NULL,revisado_por=NULL,revisado_em=NULL${type === 'discente' ? ',id_curso=?,etapa_atual=?' : ''} WHERE id_requisito=?`,
                    [
                        profile.nome,
                        profile.email,
                        details.matricula,
                        details.nome_usuario,
                        details.formacao,
                        type,
                        details.curso_informado,
                        explicitChange ? 'configuracoes' : rows[0].origem_solicitacao || 'cadastro',
                        ...(type === 'discente' ? [details.id_curso, details.etapa_atual] : []),
                        rows[0].id_requisito
                    ]
                );
                return { id_requisito: rows[0].id_requisito, notify: rows[0].estado !== 'pendente' };
            }
            const result = await insertRequest(
                c,
                id(key),
                { ...details, origem_solicitacao: explicitChange ? 'configuracoes' : 'cadastro' },
                profile
            );
            return { id_requisito: result.insertId, notify: true };
        });
        if (notify) await notifyRequirement();
        return response;
    }
    async function list(actor) {
        return transaction(async (c) => {
            await admin(c, actor);
            const [rows] = await c.execute(
                "SELECT r.*, (e.confirmado_em IS NOT NULL AND e.email=r.email) AS email_confirmado FROM docente_requisitos r LEFT JOIN email_estado e ON e.tipo='external' AND e.identidade=r.id_externo ORDER BY (r.estado='pendente') DESC,r.criado_em DESC LIMIT 300"
            );
            return rows;
        });
    }
    async function decide(actor, key, body) {
        if (
            !['aprovar', 'recusar', 'desativar'].includes(body.decisao) ||
            !Number.isSafeInteger(body.versao) ||
            body.versao < 1
        )
            fail(400, 'Decisão ou versão inválida. Atualize a lista.');
        const reply = body.decisao === 'aprovar' ? body.resposta : body.justificativa;
        if (
            (reply !== undefined && reply !== null && typeof reply !== 'string') ||
            (typeof reply === 'string' &&
                (reply.length > 1000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(reply)))
        )
            fail(
                400,
                'Resposta inválida. Use até 1000 caracteres; quebras de linha são permitidas.'
            );
        const reason =
            typeof reply === 'string' ? reply.replace(/\r\n?/g, '\n').trim() || null : null;
        if (body.decisao !== 'aprovar' && !reason)
            fail(400, 'Escreva uma justificativa para esta decisão.');
        if (body.decisao === 'desativar' && body.abuso_confirmado !== true)
            fail(400, 'Confirme a comprovação de abuso antes de desativar.');
        return transaction(async (c) => {
            await admin(c, actor);
            const [sources] = await c.execute(
                'SELECT id_externo FROM docente_requisitos WHERE id_requisito=?',
                [id(key)]
            );
            if (!sources[0]?.id_externo)
                fail(409, 'Solicitação já avaliada ou indisponível. Atualize a lista.');
            /* A mesma ordem do reenvio: conta externa antes do pedido. */
            const account = await external(c, sources[0].id_externo, true);
            const [rows] = await c.execute(
                'SELECT * FROM docente_requisitos WHERE id_requisito=? FOR UPDATE',
                [id(key)]
            );
            const r = rows[0];
            if (!r || r.estado !== 'pendente' || r.versao !== body.versao)
                fail(409, 'Solicitação alterada ou já avaliada. Atualize a lista.');
            if (r.id_externo !== account.id_externo)
                fail(409, 'A identidade da solicitação mudou. Atualize a lista.');
            const requested = requestedType(account, r);
            if (!['docente', 'servidor', 'discente'].includes(requested))
                fail(409, 'Vínculo solicitado inválido.');
            if (account.email !== r.email || account.nome !== r.nome)
                fail(
                    409,
                    'Os dados da conta mudaram. Peça ao solicitante para atualizar o pedido.'
                );
            if (body.decisao === 'recusar' || body.decisao === 'desativar') {
                await c.execute(
                    "UPDATE docente_requisitos SET estado='recusado',justificativa=?,revisado_por=?,revisado_em=NOW() WHERE id_requisito=?",
                    [reason, actor, r.id_requisito]
                );
                if (body.decisao === 'desativar') {
                    await c.execute(
                        "UPDATE publico_externo SET situacao='bloqueado' WHERE id_externo=?",
                        [account.id_externo]
                    );
                    await c.execute('DELETE FROM tokens WHERE id_externo=?', [account.id_externo]);
                    await c.execute(
                        "INSERT INTO vinculo_auditoria(id_requisito,id_externo,id_admin,acao,motivo) VALUES (?,?,?,'desativar',?)",
                        [r.id_requisito, account.id_externo, actor, reason]
                    );
                } else
                    await c.execute(
                        "INSERT INTO vinculo_auditoria(id_requisito,id_externo,id_admin,acao,motivo) VALUES (?,?,?,'recusar',?)",
                        [r.id_requisito, account.id_externo, actor, reason]
                    );
                return {
                    message:
                        body.decisao === 'desativar'
                            ? 'Conta desativada por abuso comprovado. Sessões encerradas; dados preservados.'
                            : 'Solicitação recusada. A conta permanece na Comunidade externa.'
                };
            }
            if (body.conferencia !== true)
                fail(400, 'Confirme que conferiu os dados e o vínculo com a instituição.');
            const [states] = await c.execute(
                "SELECT email,regime,confirmado_em FROM email_estado WHERE tipo='external' AND identidade=? FOR UPDATE",
                [account.id_externo]
            );
            const state = states[0];
            if (!state?.confirmado_em || state.email !== account.email)
                fail(409, 'O solicitante precisa confirmar o e-mail antes da aprovação.');
            const [existing] = await c.execute(
                'SELECT id_usuario FROM usuarios WHERE email=? OR matricula=? FOR UPDATE',
                [account.email, r.matricula]
            );
            if (existing.length)
                fail(409, 'E-mail ou matrícula já vinculados a outra conta. Revise o pedido.');
            const [sharing] = await c.execute(
                'SELECT foto FROM perfil_compartilhamento WHERE id_externo=? FOR UPDATE',
                [account.id_externo]
            );
            if (requested === 'discente')
                await courseDetails(c, {
                    tipo_solicitado: requested,
                    id_curso: r.id_curso,
                    etapa_atual: r.etapa_atual
                });
            const [created] = await c.execute(
                `INSERT INTO usuarios (nome,email,telefone,senha,tipo_usuario,matricula,foto,criado_em,id_externo_origem${requested === 'discente' ? ',id_curso,periodo' : ''}) VALUES (?,?,?,?,?,?,?,?,?${requested === 'discente' ? ',?,?' : ''})`,
                [
                    account.nome,
                    account.email,
                    account.telefone,
                    account.senha,
                    requested,
                    r.matricula,
                    sharing[0]?.foto || null,
                    account.criado_em,
                    account.id_externo,
                    ...(requested === 'discente' ? [r.id_curso, r.etapa_atual] : [])
                ]
            );
            const user = created.insertId;
            /* O ID externo permanece a origem estável da mesma conta; usuarios é a projeção institucional. */
            await c.execute(
                'INSERT INTO conta_vinculos (id_externo,id_usuario,id_requisito) VALUES (?,?,?)',
                [account.id_externo, user, r.id_requisito]
            );
            await c.execute(
                "INSERT INTO email_estado (tipo,identidade,email,regime,confirmado_em) VALUES ('users',?,?,?,?)",
                [user, account.email, state.regime, state.confirmado_em]
            );
            await c.execute(
                'UPDATE google_identidades SET id_usuario=?,id_externo=NULL WHERE id_externo=?',
                [user, account.id_externo]
            );
            if (sharing.length)
                await c.execute(
                    'UPDATE perfil_compartilhamento SET id_usuario=?,id_externo=NULL WHERE id_externo=?',
                    [user, account.id_externo]
                );
            else
                await c.execute(
                    'INSERT INTO perfil_compartilhamento (id_usuario,contato_handle) VALUES (?,?)',
                    [user, r.nome_usuario]
                );
            await c.execute(
                "UPDATE docente_requisitos SET id_usuario=?,estado='aprovado',justificativa=?,revisado_por=?,revisado_em=NOW() WHERE id_requisito=?",
                [user, reason, actor, r.id_requisito]
            );
            await require('./account-link-transfer.service').transfer(c, account.id_externo, user);
            await c.execute(
                "INSERT INTO vinculo_auditoria(id_requisito,id_externo,id_admin,acao,motivo) VALUES (?,?,?,'aprovar',?)",
                [
                    r.id_requisito,
                    account.id_externo,
                    actor,
                    reason || 'Aprovação com conferência institucional.'
                ]
            );
            await c.execute('DELETE FROM tokens WHERE id_externo=?', [account.id_externo]);
            await c.execute('DELETE FROM recuperacao_senha WHERE id_externo=?', [
                account.id_externo
            ]);
            await require('./email-verification.service').removeAccountState(
                c,
                'external',
                account.id_externo
            );
            /* Retém origem e histórico; impede um segundo acesso externo à mesma identidade. */
            await c.execute("UPDATE publico_externo SET situacao='bloqueado' WHERE id_externo=?", [
                account.id_externo
            ]);
            return {
                message:
                    { servidor: 'Servidor', docente: 'Professor', discente: 'Aluno' }[requested] +
                    ' aprovado.' +
                    ' O solicitante deve entrar novamente com o mesmo e-mail e senha ou Google.'
            };
        });
    }
    return { own, submit, startChange: (key, body) => submit(key, body, true), list, decide };
}
module.exports = { createRequirements, fields, insertRequest };
