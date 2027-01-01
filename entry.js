// Only this game's inventory. Never enumerate storage or send it to the server.
export function backupButton() {
  const button = document.createElement('button');
  button.id = 'backupOps';
  button.textContent = 'PIYO OPS のバックアップを保存';
  button.onclick = () => {
    try {
      const raw = localStorage.getItem('piyo-wardrobe-1');
      if (!raw) return alert('この環境に記録がありません。遊んでいた端末の同じアプリかブラウザで開いてください。');
      const data = JSON.parse(raw);
      if (!Array.isArray(data?.owned) || data.owned.length < 2) throw Error();
      const backup = {game:'piyo-ops', version:1, savedAt:new Date().toISOString(), data};
      const link = document.createElement('a');
      link.download = 'PIYO-OPS-' + Date.now() + '.json';
      link.href = URL.createObjectURL(new Blob([JSON.stringify(backup)], {type:'application/json'}));
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      alert('書き出せませんでした。元の記録は変更していません。');
    }
  };
  return button;
}

export async function signIn() {
  const entry = document.createElement('section');
  entry.id = 'entry';
  entry.innerHTML = `
    <div class="brand intro">
      <div class="mark" aria-hidden="true"></div><strong>ORIGAMI Games</strong>
      <div hidden><small>セーブは各ゲームの保存先に残ります。<br>アカウント別の自動同期は準備中です。</small></div>
    </div>
    <form hidden method="post">
      <h2>ログイン</h2>
      <label>メールアドレス<input type="email" autocomplete="username" required></label>
      <label>パスワード<input type="password" autocomplete="current-password" required></label>
      <button type="submit">ログイン</button>
      <button type="button">初めての方は新規登録</button>
      <div role="status"></div>
    </form>`;
  document.body.replaceChildren(entry);
  const brand = entry.querySelector('.brand');
  const info = brand.querySelector('[hidden]');
  info.append(backupButton());
  await new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1900));
  entry.className = 'ready';
  brand.classList.remove('intro');
  const form = entry.querySelector('form');
  info.hidden = form.hidden = false;
  const [email,password] = form.querySelectorAll('input');
  const [submit,toggle] = form.querySelectorAll('button');
  const message = form.querySelector('[role=status]');
  const {supabaseUrl, supabaseAnonKey} = window.PROFILE_MAKER_CONFIG;
  let registering = false;
  toggle.onclick = () => {
    registering = !registering;
    form.querySelector('h2').textContent = registering ? '新規登録' : 'ログイン';
    password.autocomplete = registering ? 'new-password' : 'current-password';
    password.minLength = registering ? 8 : 1;
    password.value = '';
    password.placeholder = registering ? '8文字以上' : '';
    submit.textContent = registering ? '登録する' : 'ログイン';
    toggle.textContent = registering ? 'ログインに戻る' : '初めての方は新規登録';
    message.textContent = '';
  };
  return new Promise(resolve => {
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = toggle.disabled = true;
      message.textContent = '確認中…';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const endpoint = registering ? 'signup?redirect_to=' + encodeURIComponent(new URL('./',location.href)) : 'token?grant_type=password';
        const response = await fetch(supabaseUrl + '/auth/v1/' + endpoint, {
          method:'POST', headers:{apikey:supabaseAnonKey,'Content-Type':'application/json'},
          body:JSON.stringify({email:email.value.trim(),password:password.value}),
          signal:controller.signal, cache:'no-store', redirect:'error'
        });
        const result = await response.json();
        if (!response.ok) {
          message.textContent = response.status === 429 ? 'しばらく待ってから再試行してください。'
            : registering ? '登録できませんでした。入力内容やメールの受信設定をご確認ください。'
            : 'メールの確認を済ませ、アドレスとパスワードをご確認ください。';
          return;
        }
        if (registering && !result.access_token) {
          toggle.onclick();
          message.textContent = '確認メールのリンクを開き、アプリに戻ってログインしてください。';
          return;
        }
        if (!result.access_token || !result.user?.id) throw Error();
        password.value = '';
        // Keep the session in this app window only. No save migration at login.
        resolve({userId:result.user.id, logout:async () => {
          await fetch(supabaseUrl + '/auth/v1/logout?scope=local', {
            method:'POST', headers:{apikey:supabaseAnonKey, Authorization:'Bearer ' + result.access_token},
            keepalive:true
          });
        }});
      } catch {
        message.textContent = '接続できませんでした。通信を確認してもう一度お試しください。';
      } finally {
        clearTimeout(timeout);
        submit.disabled = toggle.disabled = false;
      }
    };
  });
}
