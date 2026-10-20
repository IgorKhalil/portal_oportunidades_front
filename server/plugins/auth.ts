import { createAuthPlugin } from "@agent-native/core/server";

const loginHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Entrar — UFMA Oportunidades</title>
  <style>
    :root { --primary:#071D41; --accent:#0AB0AB; --crimson:#8C0333; --gold:#D3AA6E; --bg:#F4ECE0; --card:#FFFFFF; --text:#1E293B; --muted:#64748B; --border:#CBD5E1; --focus:#0AB0AB; }
    body.hc { --primary:#FFFF00; --accent:#FFFF00; --crimson:#FFFF00; --gold:#FFFF00; --bg:#000000; --card:#000000; --text:#FFFFFF; --muted:#FFFFFF; --border:#FFFFFF; --focus:#FFFF00; }
    * { box-sizing: border-box; }
    body { margin:0; min-height:100vh; font-family: Inter, system-ui, sans-serif; background:var(--bg); color:var(--text); display:grid; grid-template-columns: 1fr; }
    @media (min-width: 900px) { body { grid-template-columns: 1fr 1fr; } }
    .brand { background:var(--primary); color:#fff; padding:48px; display:flex; flex-direction:column; justify-content:space-between; }
    body.hc .brand { background:#000; border-right:2px solid #fff; }
    .brand h1 { font-size:36px; margin:0 0 12px; letter-spacing:-0.02em; }
    .brand p { font-size:16px; line-height:1.6; opacity:.9; max-width:420px; }
    .brand .bar { height:6px; width:96px; background:var(--gold); border-radius:3px; margin-bottom:24px; }
    .panel { display:flex; align-items:center; justify-content:center; padding:32px; }
    .card { width:100%; max-width:400px; background:var(--card); border:1px solid var(--border); border-radius:16px; padding:32px; }
    body.hc .card { border:2px solid #fff; }
    h2 { margin:0 0 6px; font-size:22px; }
    .sub { color:var(--muted); font-size:14px; margin:0 0 20px; }
    label { display:block; font-size:14px; font-weight:600; margin:14px 0 6px; }
    input, select { width:100%; height:44px; padding:0 12px; border:1px solid var(--border); border-radius:10px; font:inherit; background:transparent; color:var(--text); }
    input:focus-visible, select:focus-visible, button:focus-visible, a:focus-visible { outline:3px solid var(--focus); outline-offset:2px; }
    button.primary { width:100%; height:46px; margin-top:22px; border:0; border-radius:10px; background:var(--accent); color:#fff; font:inherit; font-weight:700; cursor:pointer; }
    body.hc button.primary { background:#FFFF00; color:#000; border:2px solid #fff; }
    .row { display:flex; justify-content:space-between; align-items:center; margin-top:14px; font-size:14px; }
    .link { background:none; border:0; color:var(--accent); font:inherit; font-weight:600; cursor:pointer; padding:0; text-decoration:underline; }
    body.hc .link { color:#00FFFF; }
    .error { color:#fff; background:var(--crimson); border-radius:8px; padding:10px 12px; margin-top:14px; font-size:14px; display:none; }
    .hidden { display:none; }
    .toggle { position:fixed; top:16px; right:16px; height:36px; padding:0 14px; border-radius:999px; border:1px solid var(--border); background:var(--card); color:var(--text); font:inherit; font-size:13px; cursor:pointer; }
  </style>
</head>
<body>
  <button class="toggle" type="button" id="hc" aria-pressed="false">Alto contraste</button>
  <section class="brand">
    <div>
      <div class="bar"></div>
      <h1>UFMA Oportunidades</h1>
      <p>Estágios, iniciações científicas, iniciações tecnológicas, extensão e bolsas em um só lugar para alunos e recrutadores da UFMA.</p>
    </div>
    <p style="font-size:13px;opacity:.7">Universidade Federal do Maranhão</p>
  </section>
  <main class="panel">
    <div class="card">
      <form id="login-form" novalidate>
        <h2>Entrar</h2>
        <p class="sub">Use seu e-mail institucional.</p>
        <label for="l-email">E-mail institucional</label>
        <input id="l-email" name="email" type="email" autocomplete="email" required />
        <label for="l-pass">Senha</label>
        <input id="l-pass" name="password" type="password" autocomplete="current-password" required />
        <div class="row">
          <span></span>
          <button class="link" type="button" id="forgot">Esqueci minha senha</button>
        </div>
        <button class="primary" type="submit">Entrar</button>
        <div class="row" style="justify-content:center;margin-top:18px">
          <span>Não tem conta?&nbsp;</span><button class="link" type="button" data-go="signup">Criar conta</button>
        </div>
      </form>

      <form id="signup-form" class="hidden" novalidate>
        <h2>Criar conta</h2>
        <p class="sub">Escolha seu perfil para começar.</p>
        <label for="s-name">Nome completo</label>
        <input id="s-name" name="name" required />
        <label for="s-email">E-mail institucional</label>
        <input id="s-email" name="email" type="email" autocomplete="email" required />
        <label for="s-role">Perfil</label>
        <select id="s-role" name="role">
          <option value="aluno">Aluno</option>
          <option value="recrutador">Recrutador</option>
        </select>
        <label for="s-pass">Senha (mínimo 8 caracteres)</label>
        <input id="s-pass" name="password" type="password" autocomplete="new-password" minlength="8" required />
        <button class="primary" type="submit">Criar conta</button>
        <div class="row" style="justify-content:center;margin-top:18px">
          <span>Já tem conta?&nbsp;</span><button class="link" type="button" data-go="login">Entrar</button>
        </div>
      </form>
      <div class="error" id="error" role="alert"></div>
    </div>
  </main>
  <script>
    function postJson(path, body) {
      return fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }); });
    }
    function showError(msg) { var e = document.getElementById("error"); e.textContent = msg; e.style.display = "block"; }
    function clearError() { document.getElementById("error").style.display = "none"; }
    function login(email, password) {
      return postJson("/_agent-native/auth/login", { email: email, password: password }).then(function (d) {
        if (!(d && d.ok)) throw new Error((d && d.error) || "Não foi possível entrar.");
      });
    }
    function show(which) {
      clearError();
      document.getElementById("login-form").classList.toggle("hidden", which !== "login");
      document.getElementById("signup-form").classList.toggle("hidden", which !== "signup");
    }
    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { show(b.getAttribute("data-go")); });
    });
    document.getElementById("forgot").addEventListener("click", function () {
      showError("Entre em contato com a Coordenação de Estágios para redefinir sua senha.");
    });
    document.getElementById("login-form").addEventListener("submit", function (ev) {
      ev.preventDefault(); clearError();
      var f = ev.target;
      login(f.email.value.trim(), f.password.value).then(function () { location.reload(); })
        .catch(function (err) { showError(err.message); });
    });
    document.getElementById("signup-form").addEventListener("submit", function (ev) {
      ev.preventDefault(); clearError();
      var f = ev.target;
      var email = f.email.value.trim();
      var password = f.password.value;
      postJson("/_agent-native/auth/register", { email: email, password: password })
        .then(function (d) {
          if (!(d && d.ok)) throw new Error((d && d.error) || "Não foi possível criar a conta.");
          return login(email, password);
        })
        .then(function () { location.reload(); })
        .catch(function (err) { showError(err.message); });
    });
    var hc = document.getElementById("hc");
    function applyContrast(on) {
      document.body.classList.toggle("hc", on);
      hc.setAttribute("aria-pressed", String(on));
      hc.textContent = on ? "Alto contraste: ativo" : "Alto contraste";
      try { localStorage.setItem("ufma-high-contrast", on ? "1" : "0"); } catch (e) {}
    }
    hc.addEventListener("click", function () { applyContrast(!document.body.classList.contains("hc")); });
    try { applyContrast(localStorage.getItem("ufma-high-contrast") === "1"); } catch (e) {}
  </script>
</body>
</html>`;

export default createAuthPlugin({
  rootAuth: false,
  publicPaths: ["/", "/oportunidades/:id"],
  loginHtml,
});
