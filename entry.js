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

export async function signIn({valleyMount}={}) {
  const entry = document.createElement('section');
  entry.id = 'entry';
  entry.innerHTML = `
    <div class="brand intro">
      <div class="mark" aria-hidden="true"></div><strong>ORIGAMI Games</strong>
      <div hidden><small>セーブは各ゲームの保存先に残ります。<br>この端末では次回から自動ログインします。<br>共有端末では遊んだ後にログアウトしてください。<br>セーブはアカウント別に切り替わりません。</small></div>
    </div>
    <form hidden method="post">
      <h2>ログイン</h2>
      <label>ユーザー名 または 登録済みメール<input autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="254"></label>
      <label hidden>復旧用メール（任意）<input type="email" autocomplete="email"></label>
      <label hidden>復旧コード<input autocomplete="off" autocapitalize="none"></label>
      <label>パスワード<input type="password" autocomplete="current-password" required></label>
      <button type="submit">ログイン</button>
      <button type="button">初めての方は新規登録</button>
      <button type="button">パスワードを忘れた</button>
      <div role="status"></div>
    </form>`;
  (valleyMount || document.body).replaceChildren(entry);
  const brand = entry.querySelector('.brand');
  const info = brand.querySelector('[hidden]');
  if(valleyMount) info.textContent='風見の谷では初回にデータを引き継げます。次回からこの端末では自動ログインします。共有端末では遊んだ後にログアウトしてください。';
  else info.append(backupButton());
  if(!valleyMount) await new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1900));
  const {supabaseUrl, supabaseAnonKey} = window.PROFILE_MAKER_CONFIG;
  const key = 'origami-games.session.v1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  function forget() {
    try { localStorage.removeItem(key); } catch { /* Private browsing */ }
  }
  function session(result) {
    if (!result.access_token || !result.user?.id || !result.refresh_token) throw Error();
    try { localStorage.setItem(key,result.refresh_token); } catch { /* This launch only */ }
    return {...(valleyMount ? {access:result.access_token} : {}),userId:result.user.id,
      async addVipManager(doc) {
        const {rpc,manage}=await import('./vip.js');
        const {role}=await rpc(result.access_token,'origami_access');
        const header=doc.querySelector('main header');
        if(role!=='master'||!header||header.querySelector('#manageVip')) return;
        const button=doc.createElement('button');
        button.id='manageVip';
        button.textContent='VIP管理';
        button.onclick=()=>manage(result.access_token,doc);
        header.append(button);
        const trial=doc.querySelector('#masterTrial');
        const games=doc.querySelector('main .games');
        if(trial && games){
          games.prepend(trial.content.cloneNode(true));
          games.scrollLeft=0;
        }
      },
      logout:async () => {
      forget();
      await fetch(supabaseUrl + '/auth/v1/logout?scope=local', {
        method:'POST', headers:{apikey:supabaseAnonKey, Authorization:'Bearer ' + result.access_token},
        keepalive:true
      });
    }};
  }
  async function resume() {
    const token=read();
    if (!token) return;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),10000);
    try {
      const res=await fetch(supabaseUrl+'/auth/v1/token?grant_type=refresh_token',{
        method:'POST',headers:{apikey:supabaseAnonKey,'Content-Type':'application/json'},
        body:JSON.stringify({refresh_token:token}),cache:'no-store',redirect:'error',signal:controller.signal
      });
      if (read()!==token) return;
      if (res.ok) return session(await res.json());
      if ([400,401,403].includes(res.status)) forget();
    } finally { clearTimeout(timeout); }
  }
  if (read()) {
    try {
      const saved = navigator.locks ? await navigator.locks.request(key,resume) : await resume();
      if (saved) return saved;
    } catch { /* Keep the token and game saves on network failures. */ }
  }
  if(valleyMount) valleyMount.parentNode.host.hidden=false;
  entry.className = 'ready';
  brand.classList.remove('intro');
  const form = entry.querySelector('form');
  info.hidden = form.hidden = false;
  const [name,email,code,password] = form.querySelectorAll('input');
  const [submit,toggle,forgot] = form.querySelectorAll('button');
  const message = form.querySelector('[role=status]');
  if (read()) message.textContent='自動ログインできませんでした。通信を確認してアプリを開き直してください。';
  let mode = 'login';
  function show(field,visible) {
    field.disabled = field.parentElement.hidden = !visible;
  }
  function change(next) {
    mode = next;
    const login = mode==='login', signup = mode==='signup', reset = mode==='reset';
    form.reset();
    name.parentNode.firstChild.data = login?'ユーザー名 または 登録済みメール':'ユーザー名';
    password.parentNode.firstChild.data = reset?'新しいパスワード':'パスワード';
    show(name,login||signup||reset);
    show(email,signup||mode==='mail');
    email.required = mode==='mail';
    email.parentNode.firstChild.data = signup?'復旧用メール（任意）':'登録済みメール';
    show(code,reset);
    code.required = reset;
    show(password,login||signup||reset);
    password.autocomplete = login?'current-password':'new-password';
    password.minLength = login?1:8;
    password.placeholder = login?'':'8文字以上';
    form.querySelector('h2').textContent = submit.textContent =
      ({login:'ログイン',signup:'新規登録',reset:'パスワードを変更',mail:'復旧メールを送る'})[mode];
    submit.hidden = mode==='saved';
    if(submit.hidden) form.querySelector('h2').textContent='復旧コードを保管してください';
    toggle.textContent = login?'初めての方は新規登録':'ログインに戻る';
    forgot.hidden = !login&&!reset;
    forgot.textContent = reset?'メールで復旧する':'パスワードを忘れた';
    message.textContent = signup?'本名を避け、ひらがな・カタカナ・漢字・英数字・_ の3〜20文字で。':'';
  }
  toggle.onclick = () => change(mode==='login'?'signup':'login');
  forgot.onclick = () => change(mode==='reset'?'mail':'reset');
  return new Promise(resolve=>{
    form.onsubmit = async event=>{
      event.preventDefault();
      if(submit.disabled||mode==='saved') return;
      submit.disabled=toggle.disabled=forgot.disabled=true;
      message.textContent='確認中…';
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),20000);
      try {
        const username=name.value.trim();
        const legacy=mode==='login'&&username.includes('@');
        const mail=mode==='mail';
        const path=mail?'/auth/v1/recover?redirect_to='+encodeURIComponent(new URL('./recover.html',import.meta.url)):
          legacy?'/auth/v1/token?grant_type=password':'/functions/v1/origami-account';
        const body=mail?{email:email.value.trim()}:legacy?{email:username,password:password.value}:
          {action:mode,name:username,password:password.value,email:email.value.trim(),code:code.value.trim().toLowerCase()};
        const response=await fetch(supabaseUrl+path,{
          method:'POST',headers:{apikey:supabaseAnonKey,'Content-Type':'application/json'},
          body:JSON.stringify(body),signal:controller.signal,cache:'no-store',redirect:'error'
        });
        const result=await response.json();
        if(!response.ok) {
          message.textContent=response.status===429?'時間をおいて再試行してください。':
            mode==='signup'?'登録できません。別の名前を試すか入力内容を確認してください。':'入力内容やメールの確認状況を確認してください。';
          return;
        }
        if(mail) {
          change('login');
          message.textContent='登録済みの場合はメールが届きます。リンクから変更してください。';
          return;
        }
        if(mode!=='login') {
          if(!result.code) throw Error();
          change('saved');
          const output=document.createElement('code');
          output.style.cssText='display:block;overflow-wrap:anywhere;user-select:all;font-size:16px';
          output.textContent=result.code;
          message.append('ユーザー名と一緒に安全な場所に控えてください。人に見せないでください。',output,
            result.confirm?'メールのリンクで確認後にログインしてください。':'このコードは一度だけ使えます。');
          return;
        }
        password.value = '';
        resolve(session(result));
      } catch {
        message.textContent = '接続できませんでした。通信を確認してもう一度お試しください。';
      } finally {
        clearTimeout(timeout);
        submit.disabled = toggle.disabled = forgot.disabled = false;
      }
    };
  });
}

