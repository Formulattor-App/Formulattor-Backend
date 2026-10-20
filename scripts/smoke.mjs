// Smoke test do backend local. Sobe o servidor antes (`npm run dev`)
// e rode: npm run smoke
// Usa e-mails únicos por execução e limpa os usuários de teste no fim.

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:5000";
const stamp = Date.now();
const EMAIL_A = `smoke-a-${stamp}@exemplo.com`;
const EMAIL_B = `smoke-b-${stamp}@exemplo.com`;
const PASS = "Senha123!";

let failures = 0;

function check(name, cond, extra = "") {
  if (cond) {
    console.log(`PASS ${name}`);
  } else {
    failures += 1;
    console.error(`FAIL ${name} ${extra}`);
  }
}

async function req(method, path, { token, body } = {}) {
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

const a = await req("POST", "/sign-up", { body: { name: "Smoke A", email: EMAIL_A, password: PASS } });
check("signup A 201", a.status === 201 && !!a.data?.token, JSON.stringify(a));
const tokenA = a.data?.token;

const dup = await req("POST", "/sign-up", { body: { name: "Smoke A", email: EMAIL_A, password: PASS } });
check("signup duplicado 400", dup.status === 400, JSON.stringify(dup));

const badLogin = await req("POST", "/auth", { body: { email: EMAIL_A, password: "errada" } });
check("login errado 400", badLogin.status === 400, JSON.stringify(badLogin));

const login = await req("POST", "/auth", { body: { email: EMAIL_A, password: PASS } });
check("login certo 200", login.status === 200 && !!login.data?.token, JSON.stringify(login));

const noAuth = await req("GET", "/users");
check("users sem token 401", noAuth.status === 401, JSON.stringify(noAuth));

const users = await req("GET", "/users", { token: tokenA });
check(
  "users com token 200 sem senha",
  users.status === 200 && Array.isArray(users.data) && !JSON.stringify(users.data).includes("senha"),
  JSON.stringify(users).slice(0, 300)
);

const me = await req("GET", `/user/${encodeURIComponent(EMAIL_A)}`);
check("get user publico sem senha", me.status === 200 && me.data?.senha === undefined, JSON.stringify(me).slice(0, 300));
const userIdA = me.data?.id;

const enrollBad = await req("POST", "/enroll", { token: tokenA, body: { subject_id: 99, email: EMAIL_A } });
check("enroll materia invalida 400", enrollBad.status === 400, JSON.stringify(enrollBad));

const enroll = await req("POST", "/enroll", { token: tokenA, body: { subject_id: 1, email: EMAIL_A } });
check("enroll fisica 201", enroll.status === 201, JSON.stringify(enroll));

const enrollDup = await req("POST", "/enroll", { token: tokenA, body: { subject_id: 1, email: EMAIL_A } });
check("enroll duplicado 400", enrollDup.status === 400, JSON.stringify(enrollDup));

const enrollments = await req("GET", `/enrollments/${userIdA}`, { token: tokenA });
check("enrollments lista", enrollments.status === 200 && Array.isArray(enrollments.data) && enrollments.data.length === 1, JSON.stringify(enrollments));

const listaAulas = await req("GET", "/aulas", { token: tokenA });
const todasAulas = Array.isArray(listaAulas.data) ? listaAulas.data : [];
const aulaFis = todasAulas.find((a) => a.materia_id === 1);
const aulaQui = todasAulas.find((a) => a.materia_id === 2);
check(
  "43 aulas reais com resumo",
  listaAulas.status === 200 && todasAulas.length === 43 &&
  todasAulas.every((a) => typeof a.nome === "string" && typeof a.resumo === "string" && typeof a.vista === "boolean"),
  `total=${todasAulas.length}`
);

const vista1 = await req("POST", `/aulas/${aulaFis.id}/vista`, { token: tokenA });
check("registra vista 200", vista1.status === 200, JSON.stringify(vista1));
await req("POST", `/aulas/${aulaFis.id}/vista`, { token: tokenA });

const perfilSelf = await req("GET", `/perfil/${userIdA}`, { token: tokenA });
const nomesConq = (perfilSelf.data?.conquistas ?? []).map((c) => c.nome);
check(
  "perfil proprio completo",
  perfilSelf.status === 200 && perfilSelf.data?.isSelf === true && perfilSelf.data?.private === false &&
  (perfilSelf.data?.vistas ?? []).length === 1 &&
  nomesConq.includes("primeira-matricula") && nomesConq.includes("primeira-aula"),
  JSON.stringify(perfilSelf).slice(0, 400)
);

await req("PATCH", "/user/update", { token: tokenA, body: { descricao: "Olá, eu sou um teste" } });
await req("PATCH", "/user/update", { token: tokenA, body: { descricao: "x".repeat(400), admin: true } });
const perfilDesc = await req("GET", `/perfil/${userIdA}`, { token: tokenA });
check(
  "descricao salva e truncada, admin ignorado",
  (perfilDesc.data?.descricao ?? "").length <= 300 && perfilDesc.data?.admin === undefined,
  JSON.stringify(perfilDesc).slice(0, 300)
);

const perfilBadId = await req("GET", "/perfil/abc", { token: tokenA });
check("perfil id invalido 400", perfilBadId.status === 400, JSON.stringify(perfilBadId));
const perfil404 = await req("GET", "/perfil/99999", { token: tokenA });
check("perfil inexistente 404", perfil404.status === 404, JSON.stringify(perfil404));
const perfilNoAuth = await req("GET", `/perfil/${userIdA}`);
check("perfil sem token 401", perfilNoAuth.status === 401, JSON.stringify(perfilNoAuth));

const gated = await req("GET", `/aulas/${aulaQui.id}`, { token: tokenA });
check("aula sem matricula 400", gated.status === 400, JSON.stringify(gated));

const aula = await req("GET", `/aulas/${aulaFis.id}`, { token: tokenA });
check(
  "aula com markdown real",
  aula.status === 200 && aula.data?.id === aulaFis.id &&
  typeof aula.data?.markdown === "string" && aula.data.markdown.startsWith("# "),
  JSON.stringify(aula.data).slice(0, 200)
);

const listaAulas2 = await req("GET", "/aulas", { token: tokenA });
const refetchFis = (Array.isArray(listaAulas2.data) ? listaAulas2.data : []).find((a) => a.id === aulaFis.id);
check("aula vista marcada na lista", refetchFis?.vista === true, JSON.stringify(refetchFis).slice(0, 200));

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();

const listaExercicios = await req("GET", "/exercicios", { token: tokenA });
const aulasExercicios = Array.isArray(listaExercicios.data?.aulas) ? listaExercicios.data.aulas : [];
const exercicioFis = aulasExercicios.find((a) => a.id === aulaFis.id);
const exercicioQui = aulasExercicios.find((a) => a.id === aulaQui.id);
check(
  "exercicios: 43 aulas e 86 questoes",
  listaExercicios.status === 200 &&
    listaExercicios.data?.total === 86 &&
    aulasExercicios.length === 43 &&
    aulasExercicios.every((a) => a.total === 2) &&
    exercicioFis?.matriculado === true &&
    exercicioQui?.matriculado === false,
  JSON.stringify(listaExercicios.data).slice(0, 400)
);

const detalheExercicios = await req("GET", `/exercicios/aula/${aulaFis.id}`, { token: tokenA });
const exerciciosFis = Array.isArray(detalheExercicios.data?.exercicios) ? detalheExercicios.data.exercicios : [];
check(
  "exercicios da aula sem gabarito",
  detalheExercicios.status === 200 &&
    exerciciosFis.length === 2 &&
    exerciciosFis.every((e) => Array.isArray(e.alternativas) && e.alternativas.length === 4) &&
    !JSON.stringify(detalheExercicios.data).includes("verdadeira"),
  JSON.stringify(detalheExercicios.data).slice(0, 400)
);

const detalheQui = await req("GET", `/exercicios/aula/${aulaQui.id}`, { token: tokenA });
check(
  "exercicios bloqueados sem matricula",
  detalheQui.status === 200 &&
    detalheQui.data?.aula?.matriculado === false &&
    Array.isArray(detalheQui.data?.exercicios) &&
    detalheQui.data.exercicios.length === 0,
  JSON.stringify(detalheQui.data).slice(0, 300)
);

const qFis = await prisma.questoes.findFirst({
  where: { aula_id: aulaFis.id },
  include: { respperg: true },
  orderBy: { id: "asc" },
});
const qFis2 = await prisma.questoes.findFirst({
  where: { aula_id: aulaFis.id, id: { not: qFis?.id } },
  include: { respperg: true },
  orderBy: { id: "asc" },
});
const qQui = await prisma.questoes.findFirst({
  where: { aula_id: aulaQui.id },
  include: { respperg: true },
});
const certaFis = qFis?.respperg.find((a) => a.verdadeira);
const erradaFis = qFis?.respperg.find((a) => !a.verdadeira);
const certaFis2 = qFis2?.respperg.find((a) => a.verdadeira);
const certaQui = qQui?.respperg.find((a) => a.verdadeira);
const qFisId = qFis?.id ?? 0;
const qFis2Id = qFis2?.id ?? 0;
const qQuiId = qQui?.id ?? 0;

check(
  "base tem gabarito para o smoke",
  Boolean(qFis && qFis2 && qQui && certaFis && erradaFis && certaFis2 && certaQui),
  `qFis=${qFisId} qFis2=${qFis2Id} qQui=${qQuiId}`
);

const respostaErrada = await req("POST", `/exercicios/${qFisId}/responder`, {
  token: tokenA,
  body: { alternativa_id: erradaFis?.id ?? 0 },
});
check(
  "resposta errada nao pontua",
  respostaErrada.status === 200 &&
    respostaErrada.data?.correta === false &&
    respostaErrada.data?.pontos_ganhos === 0 &&
    respostaErrada.data?.pontuacao === 0 &&
    respostaErrada.data?.alternativa_correta_id === certaFis?.id,
  JSON.stringify(respostaErrada).slice(0, 300)
);

const respostaCerta = await req("POST", `/exercicios/${qFisId}/responder`, {
  token: tokenA,
  body: { alternativa_id: certaFis?.id ?? 0 },
});
check(
  "primeiro acerto soma 10",
  respostaCerta.status === 200 &&
    respostaCerta.data?.correta === true &&
    respostaCerta.data?.pontos_ganhos === 10 &&
    respostaCerta.data?.pontuacao === 10 &&
    respostaCerta.data?.ja_acertou === false,
  JSON.stringify(respostaCerta).slice(0, 300)
);

const respostaRepetida = await req("POST", `/exercicios/${qFisId}/responder`, {
  token: tokenA,
  body: { alternativa_id: certaFis?.id ?? 0 },
});
check(
  "acerto repetido nao farma pontos",
  respostaRepetida.status === 200 &&
    respostaRepetida.data?.pontos_ganhos === 0 &&
    respostaRepetida.data?.pontuacao === 10 &&
    respostaRepetida.data?.ja_acertou === true,
  JSON.stringify(respostaRepetida).slice(0, 300)
);

const respostaCerta2 = await req("POST", `/exercicios/${qFis2Id}/responder`, {
  token: tokenA,
  body: { alternativa_id: certaFis2?.id ?? 0 },
});
check(
  "segundo acerto soma 20",
  respostaCerta2.status === 200 &&
    respostaCerta2.data?.pontos_ganhos === 10 &&
    respostaCerta2.data?.pontuacao === 20,
  JSON.stringify(respostaCerta2).slice(0, 300)
);

const respostaSemMatricula = await req("POST", `/exercicios/${qQuiId}/responder`, {
  token: tokenA,
  body: { alternativa_id: certaQui?.id ?? 0 },
});
check("resposta sem matricula 400", respostaSemMatricula.status === 400, JSON.stringify(respostaSemMatricula));

const respostaAlternativaAlheia = await req("POST", `/exercicios/${qFisId}/responder`, {
  token: tokenA,
  body: { alternativa_id: certaFis2?.id ?? 0 },
});
check(
  "alternativa de outra questao 400",
  respostaAlternativaAlheia.status === 400,
  JSON.stringify(respostaAlternativaAlheia)
);

const resumoExercicios = await req("GET", "/exercicios/resumo", { token: tokenA });
check(
  "resumo de exercicios",
  resumoExercicios.status === 200 &&
    resumoExercicios.data?.total === 86 &&
    resumoExercicios.data?.respondidos === 2 &&
    resumoExercicios.data?.acertos === 2 &&
    resumoExercicios.data?.pontuacao === 20,
  JSON.stringify(resumoExercicios).slice(0, 300)
);

const listaDepois = await req("GET", "/exercicios", { token: tokenA });
const fisDepois = (listaDepois.data?.aulas ?? []).find((a) => a.id === aulaFis.id);
check(
  "aula concluida na lista",
  fisDepois?.acertos === 2 && fisDepois?.concluida === true && listaDepois.data?.pontuacao === 20,
  JSON.stringify(fisDepois).slice(0, 300)
);

await req("PATCH", "/user/update", { token: tokenA, body: { nome: "Smoke A Editado", admin: true, pontuacao: 9999 } });
const afterPatch = await req("GET", `/user/${encodeURIComponent(EMAIL_A)}`);
check(
  "whitelist ignora admin/pontuacao",
  afterPatch.data?.nome === "Smoke A Editado" && afterPatch.data?.admin === false && (afterPatch.data?.pontuacao ?? 0) === 20,
  JSON.stringify(afterPatch).slice(0, 300)
);

const loginAdmin = await req("POST", "/auth", { body: { email: "admin@admin", password: "AdminDoFormulattorReceba" } });
const tokenAdmin = loginAdmin.data?.token;
check("login admin do seed 200", loginAdmin.status === 200 && !!tokenAdmin, JSON.stringify(loginAdmin).slice(0, 120));

await req("PATCH", "/user/update", { token: tokenAdmin, body: { settings: { custom: { enabled: true, url: "https://exemplo.com/foto.png" } } } });
const adminMe = await req("GET", "/user/admin@admin");
check(
  "admin persiste foto personalizada",
  adminMe.data?.settings?.custom?.enabled === true && adminMe.data?.settings?.custom?.url === "https://exemplo.com/foto.png",
  JSON.stringify(adminMe.data?.settings).slice(0, 200)
);

await req("PATCH", "/user/update", { token: tokenA, body: { settings: { custom: { enabled: true, url: "https://exemplo.com/x.png" } } } });
const aMe2 = await req("GET", `/user/${encodeURIComponent(EMAIL_A)}`);
check("comum nao persiste custom", aMe2.data?.settings?.custom === undefined, JSON.stringify(aMe2.data?.settings).slice(0, 200));

await req("PATCH", "/user/update", { token: tokenAdmin, body: { settings: { custom: { enabled: true, url: "http://inseguro/x.png" } } } });
const adminMe2 = await req("GET", "/user/admin@admin");
check("url sem https desabilita", adminMe2.data?.settings?.custom?.enabled === false, JSON.stringify(adminMe2.data?.settings).slice(0, 200));

const b = await req("POST", "/sign-up", { body: { name: "Smoke B", email: EMAIL_B, password: PASS } });
const tokenB = b.data?.token;
check("signup B 201", b.status === 201 && !!tokenB, JSON.stringify(b));

const perfilPrivate = await req("GET", `/perfil/${userIdA}`, { token: tokenB });
check(
  "perfil privado limitado para nao-amigo",
  perfilPrivate.status === 200 && perfilPrivate.data?.private === true &&
  perfilPrivate.data?.descricao === undefined && perfilPrivate.data?.conquistas === undefined,
  JSON.stringify(perfilPrivate).slice(0, 300)
);

const selfReq = await req("POST", "/friends/send_request", { token: tokenA, body: { senderEmail: EMAIL_A, recipientEmail: EMAIL_A } });
check("pedido para si 400", selfReq.status === 400, JSON.stringify(selfReq));

const sent = await req("POST", "/friends/send_request", { token: tokenA, body: { senderEmail: EMAIL_A, recipientEmail: EMAIL_B } });
check("pedido enviado 201", sent.status === 201, JSON.stringify(sent));

const sentDup = await req("POST", "/friends/send_request", { token: tokenA, body: { senderEmail: EMAIL_A, recipientEmail: EMAIL_B } });
check("pedido duplicado 400", sentDup.status === 400, JSON.stringify(sentDup));

const received = await req("GET", `/friends/received_requests/${encodeURIComponent(EMAIL_B)}`, { token: tokenB });
check("recebidos array", received.status === 200 && Array.isArray(received.data) && received.data.length === 1, JSON.stringify(received));
const reqId = received.data?.[0]?.id;

const accept = await req("POST", `/friends/accept/${reqId}`, { token: tokenB });
check("aceite 200", accept.status === 200, JSON.stringify(accept));

const friendsA = await req("GET", `/user/friends/${encodeURIComponent(EMAIL_A)}`, { token: tokenA });
check("amizade efetivada", friendsA.status === 200 && Array.isArray(friendsA.data) && friendsA.data.includes(EMAIL_B), JSON.stringify(friendsA));

const perfilFriend = await req("GET", `/perfil/${userIdA}`, { token: tokenB });
const nomesConqB = (perfilFriend.data?.conquistas ?? []).map((c) => c.nome);
check(
  "amigo ve perfil completo",
  perfilFriend.status === 200 && perfilFriend.data?.private === false && perfilFriend.data?.isFriend === true &&
  (perfilFriend.data?.amigos ?? []).length >= 1 && nomesConqB.includes("primeira-amizade"),
  JSON.stringify(perfilFriend).slice(0, 400)
);

const c = await req("POST", "/sign-up", { body: { name: "Smoke C", email: `smoke-c-${stamp}@exemplo.com`, password: PASS } });
const tokenC = c.data?.token;
const EMAIL_C = `smoke-c-${stamp}@exemplo.com`;
check("signup C 201", c.status === 201 && !!tokenC, JSON.stringify(c));

const directPrivate = await req("POST", "/chat/direta", { token: tokenA, body: { usuario_id: 999999 } });
check("direta usuario inexistente 404", directPrivate.status === 404, JSON.stringify(directPrivate));

const meC = await req("GET", `/user/${encodeURIComponent(EMAIL_C)}`);
const directBlocked = await req("POST", "/chat/direta", { token: tokenA, body: { usuario_id: meC.data?.id } });
check("direta com privado nao-amigo 403", directBlocked.status === 403, JSON.stringify(directBlocked));

const direct = await req("POST", "/chat/direta", { token: tokenA, body: { usuario_id: (await req("GET", `/user/${encodeURIComponent(EMAIL_B)}`)).data?.id } });
check("direta com amigo 201/200", (direct.status === 201 || direct.status === 200) && !!direct.data?.conversa_id, JSON.stringify(direct));
const conversaId = direct.data?.conversa_id;

const msg1 = await req("POST", `/chat/${conversaId}/mensagens`, { token: tokenA, body: { texto: "Olá, teste secreto" } });
check("envio REST 201", msg1.status === 201 && msg1.data?.id, JSON.stringify(msg1));

const hist = await req("GET", `/chat/${conversaId}/mensagens`, { token: tokenB });
check(
  "historico descriptografado",
  hist.status === 200 && Array.isArray(hist.data) && hist.data.length === 1 && hist.data[0]?.texto === "Olá, teste secreto",
  JSON.stringify(hist).slice(0, 300)
);

const histBlocked = await req("GET", `/chat/${conversaId}/mensagens`, { token: tokenC });
check("historico fora da conversa 403", histBlocked.status === 403, JSON.stringify(histBlocked));

const bruta = await prisma.mensagem.findFirst({ where: { conversa_id: conversaId }, select: { texto: true } });
check(
  "mensagem cifrada em repouso",
  !!bruta && bruta.texto.startsWith("v1:") && !bruta.texto.includes("teste secreto"),
  (bruta?.texto ?? "").slice(0, 60)
);
await prisma.$disconnect();

const grupoPub = await req("POST", "/chat/grupos", { token: tokenA, body: { nome: "Grupo Smoke", publica: true } });
check("grupo publico 201", grupoPub.status === 201 && !!grupoPub.data?.conversa_id, JSON.stringify(grupoPub));

const dir = await req("GET", "/chat/grupos/publicos", { token: tokenB });
check(
  "diretorio lista o grupo",
  dir.status === 200 && Array.isArray(dir.data) && dir.data.some((g) => g.id === grupoPub.data?.conversa_id),
  JSON.stringify(dir).slice(0, 300)
);

const joinPub = await req("POST", "/chat/grupos/entrar", { token: tokenB, body: { conversa_id: grupoPub.data?.conversa_id } });
check("entrar em grupo publico 200", joinPub.status === 200, JSON.stringify(joinPub));

const grupoPriv = await req("POST", "/chat/grupos", { token: tokenA, body: { nome: "Grupo Secreto", publica: false } });
check(
  "grupo privado com codigo",
  grupoPriv.status === 201 && !!grupoPriv.data?.codigo_convite,
  JSON.stringify(grupoPriv)
);

const joinWrong = await req("POST", "/chat/grupos/entrar", { token: tokenB, body: { codigo: "ERRADO00" } });
check("codigo errado 404", joinWrong.status === 404, JSON.stringify(joinWrong));

const joinPriv = await req("POST", "/chat/grupos/entrar", { token: tokenB, body: { codigo: grupoPriv.data?.codigo_convite } });
check("entrar com codigo 200", joinPriv.status === 200, JSON.stringify(joinPriv));

const joinPrivNoCode = await req("POST", "/chat/grupos/entrar", { token: tokenC, body: { conversa_id: grupoPriv.data?.conversa_id } });
check("privado sem codigo 403", joinPrivNoCode.status === 403, JSON.stringify(joinPrivNoCode));

const leavePub = await req("DELETE", `/chat/${grupoPub.data?.conversa_id}/sair`, { token: tokenB });
check("sair do grupo 200", leavePub.status === 200, JSON.stringify(leavePub));

const histAfterLeave = await req("GET", `/chat/${grupoPub.data?.conversa_id}/mensagens`, { token: tokenB });
check("historico apos sair 403", histAfterLeave.status === 403, JSON.stringify(histAfterLeave));

const solo = await req("POST", "/chat/grupos", { token: tokenC, body: { nome: "Solo", publica: false } });
const leaveSolo = await req("DELETE", `/chat/${solo.data?.conversa_id}/sair`, { token: tokenC });
const listaC = await req("GET", "/chat/conversas", { token: tokenC });
check(
  "ultimo a sair apaga a conversa",
  leaveSolo.status === 200 && Array.isArray(listaC.data) && !listaC.data.some((c) => c.id === solo.data?.conversa_id),
  JSON.stringify(listaC).slice(0, 300)
);

const wsOk = await new Promise((resolve) => {
  const timer = setTimeout(() => resolve(false), 8000);
  try {
    const ws = new WebSocket(BASE.replace("http", "ws"));
    let fase = "auth";
    ws.onopen = () => ws.send(JSON.stringify({ tipo: "auth", token: tokenA }));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data.toString());
      if (fase === "auth" && m.tipo === "pronto") {
        fase = "entrar";
        ws.send(JSON.stringify({ tipo: "entrar", conversaId }));
      } else if (fase === "entrar" && m.tipo === "entrou") {
        fase = "msg";
        ws.send(JSON.stringify({ tipo: "mensagem", conversaId, texto: "ping ws", eco: "e1" }));
      } else if (fase === "msg" && m.tipo === "mensagem" && m.mensagem?.texto === "ping ws" && m.eco === "e1") {
        clearTimeout(timer);
        ws.close();
        resolve(true);
      }
    };
    ws.onerror = () => { clearTimeout(timer); resolve(false); };
  } catch {
    clearTimeout(timer);
    resolve(false);
  }
});
check("tempo real via websocket", wsOk === true);

const remove = await req("POST", "/friends/remove", { token: tokenA, body: { user_email: EMAIL_A, friend_email: EMAIL_B } });
check("remover amizade 200", remove.status === 200, JSON.stringify(remove));

const meB = await req("GET", `/user/${encodeURIComponent(EMAIL_B)}`);
const delOther = await req("DELETE", `/user/delete/${meB.data?.id}`, { token: tokenA });
check("deletar outro sem admin 403", delOther.status === 403, JSON.stringify(delOther));

const delB = await req("DELETE", `/user/delete/${meB.data?.id}`, { token: tokenB });
check("deletar proprio 200", delB.status === 200, JSON.stringify(delB));

const loginB = await req("POST", "/auth", { body: { email: EMAIL_B, password: PASS } });
check("login apos delete 400", loginB.status === 400, JSON.stringify(loginB));

const delA = await req("DELETE", `/user/delete/${userIdA}`, { token: tokenA });
check("limpeza A 200", delA.status === 200, JSON.stringify(delA));

const delC = await req("DELETE", `/user/delete/${meC.data?.id}`, { token: tokenC });
check("limpeza C 200", delC.status === 200, JSON.stringify(delC));

if (failures > 0) {
  console.error(`${failures} falha(s) no smoke.`);
  process.exit(1);
}
console.log("Smoke OK: todas as etapas passaram.");
