// Número de WhatsApp da Elih (só dígitos, com 55 + DDD). Ex.: 5511999999999
var WHATSAPP = "5511996579499";
(function(){
  var f = document.getElementById('simulador'); if(!f) return;
  var err = document.getElementById('sim-erro');
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var d = new FormData(f), perfil = d.get('perfil');
    var falta = [];
    if(!perfil) falta.push('para quem é o plano');
    if(!d.get('vidas')) falta.push('quantas pessoas');
    if(!(d.get('idades')||'').trim()) falta.push('as idades');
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
      '• Pessoas: ' + d.get('vidas'),
      '• Idades: ' + d.get('idades').trim()
    ];
    if((d.get('hospital')||'').trim()) linhas.push('• Hospital/região: ' + d.get('hospital').trim());
    if((d.get('atual')||'').trim()) linhas.push('• Plano atual: ' + d.get('atual').trim());
    linhas.push('• Página: ' + document.title.split('|')[0].trim());
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
    try { if(window.fbq) fbq('track','Lead'); if(window.gtag) gtag('event','generate_lead'); } catch(_){}
    window.location.href = url;
  });
})();
