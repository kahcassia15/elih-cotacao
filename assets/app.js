(function(){
  var b = document.querySelector('.wa-flutua'), f = document.getElementById('simulador') || document.getElementById('raiox');
  if(!b) return;
  if(!f || !('IntersectionObserver' in window)){ b.classList.remove('off'); return; }
  new IntersectionObserver(function(es){ b.classList.toggle('off', es[0].isIntersecting); }).observe(f);
})();
// Número de WhatsApp da Elih (só dígitos, com 55 + DDD). Ex.: 5511999999999
var WHATSAPP = "5511996579499";
(function(){
  var f = document.getElementById('simulador'); if(!f) return;
  var err = document.getElementById('sim-erro');
  var p2 = f.querySelector('.passo2'), cont = document.getElementById('sim-cont'), err1 = document.getElementById('sim-erro1');
  if(p2 && cont){
    p2.hidden = true; cont.hidden = false; f.querySelector('.passo-ind').hidden = false;
    cont.addEventListener('click', function(){
      var d = new FormData(f), falta = [];
      if(!d.get('perfil')) falta.push('para quem é o plano');
      if(!d.get('vidas')) falta.push('quantas pessoas');
      if(!d.get('quando')) falta.push('quando pretende contratar');
      if(falta.length){ err1.textContent = 'Falta escolher: ' + falta.join(', ') + '.'; err1.hidden = false; return; }
      err1.hidden = true; f.querySelector('.passo1').hidden = true; p2.hidden = false;
      document.getElementById('passo-n').textContent = '2'; f.querySelector('.voltar').hidden = false;
      try { if(window.fbq) fbq('trackCustom','SimuladorPasso2'); if(window.gtag) gtag('event','simulador_passo2'); } catch(_){}
      var c = f.querySelector('[name=cidade]'); if(c) c.focus();
    });
    document.getElementById('sim-volta').addEventListener('click', function(e){ e.preventDefault();
      p2.hidden = true; f.querySelector('.passo1').hidden = false; document.getElementById('passo-n').textContent = '1'; });
  }
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var d = new FormData(f), perfil = d.get('perfil');
    var falta = [];
    if(!perfil) falta.push('para quem é o plano');
    if(!d.get('vidas')) falta.push('quantas pessoas');
    var nv = parseInt(d.get('vidas')||'0',10);
    if(nv && nv <= 10 && !(d.get('idades')||'').trim()) falta.push('as idades');
    if(!d.get('tem')) falta.push('se tem plano hoje');
    if(!d.get('quando')) falta.push('quando pretende contratar');
    if(!(d.get('nome')||'').trim()) falta.push('seu nome');
    if(!d.get('ok')) falta.push('o aceite para enviar os dados');
    if(falta.length){ err.textContent = 'Falta preencher: ' + falta.join(', ') + '.'; err.hidden = false; return; }
    err.hidden = true;
    var linhas = [
      'Olá! Vim pelo site da Elih e quero uma cotação de plano de saúde.',
      '',
      '• Nome: ' + d.get('nome').trim(),
      '• Perfil: ' + perfil,
      '• Cidade: ' + d.get('cidade'),
      '• Pessoas: ' + d.get('vidas')
    ];
    if((d.get('idades')||'').trim()) linhas.push('• Idades: ' + d.get('idades').trim());
    linhas.push('• Plano hoje: ' + d.get('tem'));
    linhas.push('• Quando: ' + d.get('quando'));
    if((d.get('hospital')||'').trim()) linhas.push('• Hospital/região: ' + d.get('hospital').trim());
    if((d.get('atual')||'').trim()) linhas.push('• Operadora/valor atual: ' + d.get('atual').trim());
    linhas.push('• Página: ' + document.title.split('|')[0].trim());
    var tipo = perfil === 'Família' ? 'PF' : (perfil === 'MEI' ? 'MEI' : 'PJ');
    var urg = d.get('quando') === 'Este mês' ? 'A' : (d.get('quando') === 'Nos próximos 3 meses' ? 'B' : 'C');
    var troca = d.get('tem') === 'Tenho e quero trocar ou pagar menos' ? 'T' : '';
    linhas.push('• Código: ' + tipo + nv + '-' + urg + troca);
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
    try { if(window.fbq) fbq('track','Lead'); if(window.gtag) gtag('event','generate_lead'); } catch(_){}
    window.location.href = url;
  });
})();
(function(){
  var f = document.getElementById('raiox'); if(!f) return;
  var err = document.getElementById('rx-erro'), out = document.getElementById('rx-res');
  var REF = {
    pme: {v: 13.48, t: 'média dos contratos coletivos com até 29 vidas no início de 2026 (ANS)'},
    grande: {v: 8.71, t: 'média dos contratos coletivos com 30 vidas ou mais no início de 2026 (ANS)'},
    adesao: {v: 9.9, t: 'média dos planos coletivos no início de 2026 (ANS)'},
    individual: {v: 5.11, t: 'teto da ANS para planos individuais de maio/2026 a abril/2027', teto: true}
  };
  function num(s){ s = String(s||'').replace(/[^0-9,.]/g,''); if(s.indexOf(',')>-1){ s = s.replace(/\./g,'').replace(',', '.'); } return parseFloat(s); }
  function brl(n){ return n.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}); }
  function pct(n, d){ return n.toLocaleString('pt-BR', {maximumFractionDigits: d||1}) + '%'; }
  var ultimo = null;
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var d = new FormData(f), a = num(d.get('antes')), b = num(d.get('depois')), vidas = d.get('vidas');
    if(!vidas || !(a>0) || !(b>0)){ err.textContent = 'Preencha o número de pessoas e as duas mensalidades.'; err.hidden = false; return; }
    err.hidden = true;
    var tipo = d.get('tipo'), ref = REF[tipo], p = (b/a - 1) * 100, extra = (b - a) * 12;
    var acima = p > ref.v + 0.05;
    var h = '<p class="rx-big">Seu reajuste: <strong>' + pct(p) + '</strong></p>';
    h += '<p>Referência: <strong>' + pct(ref.v, 2) + '</strong>, ' + ref.t + '.</p>';
    if(extra > 0) h += '<p>Na prática: <strong>' + brl(extra) + ' a mais por ano</strong>.</p>';
    if(ref.teto && acima){
      h += '<p class="alerta">Seu aumento passou do teto da ANS. Se ninguém mudou de faixa etária (por exemplo, fez 59 anos), vale verificar com a operadora. A ANS também tem canais de atendimento ao consumidor.</p>';
    } else if(acima){
      h += '<p class="alerta">Seu reajuste ficou <strong>acima da média</strong>. Vale comparar: muitas vezes dá para trocar de operadora ou de produto aproveitando a carência já cumprida.</p>';
    } else {
      h += '<p>Seu reajuste está dentro da média. Mesmo assim, uma comparação pode mostrar opções com a mesma rede por menos.</p>';
    }
    h += '<p class="rx-obs">Mudança de faixa etária também aumenta a mensalidade e entra nesse cálculo. Médias servem como referência; cada contrato tem suas regras.</p>';
    h += '<label class="lgpd"><input type="checkbox" id="rx-ok"> <span>Concordo em enviar estes dados à Elih Seguros pelo WhatsApp, conforme a <a href="/privacidade.html">política de privacidade</a>.</span></label>';
    h += '<button type="button" class="btn" id="rx-wa">Quero uma revisão grátis no WhatsApp</button>';
    out.innerHTML = h; out.hidden = false;
    ultimo = {tipo: f.tipo.options[f.tipo.selectedIndex].text, vidas: vidas, a: a, b: b, p: p, op: (d.get('operadora')||'').trim()};
    try { if(window.gtag) gtag('event','raiox_calculado'); } catch(_){}
    out.scrollIntoView({behavior:'smooth', block:'start'});
  });
  out.addEventListener('click', function(e){
    if(e.target.id !== 'rx-wa' || !ultimo) return;
    if(!document.getElementById('rx-ok').checked){ alertBox(); return; }
    var l = ['Olá! Fiz o Raio-X do Reajuste no site da Elih e quero uma revisão do meu plano.', '',
      '• Tipo: ' + ultimo.tipo, '• Pessoas: ' + ultimo.vidas,
      '• Antes: ' + brl(ultimo.a), '• Depois: ' + brl(ultimo.b), '• Reajuste: ' + pct(ultimo.p)];
    if(ultimo.op) l.push('• Operadora: ' + ultimo.op);
    try { if(window.fbq) fbq('track','Lead'); if(window.gtag) gtag('event','generate_lead'); } catch(_){}
    window.location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(l.join('\n'));
  });
  function alertBox(){
    var p = out.querySelector('.rx-falta');
    if(!p){ p = document.createElement('p'); p.className = 'erro rx-falta'; p.textContent = 'Marque o aceite para enviar os dados.'; out.insertBefore(p, document.getElementById('rx-wa')); }
  }
})();
