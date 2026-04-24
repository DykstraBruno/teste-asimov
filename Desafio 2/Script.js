/* ============================================
   Asimov Academy — Hero Section
   Efeito de digitação no painel de saída da IA
   ============================================ */

(function () {
  'use strict';

  const phrases = [
    'Pronto. Identifiquei 3 pontos-chave no texto enviado.',
    'Consegui processar 1.420 linhas em 2.1 segundos.',
    'Gerando relatório com base nos dados de vendas...'
  ];

  const target = document.getElementById('ai-typing');
  if (!target) return;

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tick() {
    const current = phrases[phraseIndex];

    if (!isDeleting) {
      // Typing forward
      target.textContent = current.slice(0, charIndex + 1);
      charIndex++;

      if (charIndex === current.length) {
        // Pause at the end before deleting
        isDeleting = true;
        setTimeout(tick, 2200);
        return;
      }

      // Random typing speed for a natural feel
      setTimeout(tick, 28 + Math.random() * 28);
    } else {
      // Deleting backward
      target.textContent = current.slice(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }

      setTimeout(tick, 14);
    }
  }

  tick();
})();