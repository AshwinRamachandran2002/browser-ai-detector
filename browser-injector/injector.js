// Browser injector - captures DOM click events and sends to SDK API
// This can be loaded as a browser extension or injected via native messaging

(function() {
  'use strict';

  const SDK_API_URL = 'http://localhost:9999/api/events/dom';

  console.log('[Click Detection SDK] Browser injector loaded');

  // Listen for all click events
  document.addEventListener('click', async function(event) {
    const timestamp = Date.now() / 1000; // Convert to seconds

    const clickData = {
      x: event.clientX,
      y: event.clientY,
      timestamp: timestamp,
      isTrusted: event.isTrusted,
      target: {
        tagName: event.target.tagName,
        id: event.target.id,
        className: event.target.className
      }
    };

    console.log('[Click Detection SDK] DOM click:', clickData);

    // Send to SDK API
    try {
      const response = await fetch(SDK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          x: clickData.x,
          y: clickData.y,
          timestamp: clickData.timestamp
        })
      });

      const result = await response.json();

      if (result.is_suspicious) {
        console.warn('[Click Detection SDK] ⚠️ SUSPICIOUS CLICK DETECTED!', result);

        // Optional: Visual warning
        showSuspiciousClickWarning(event.clientX, event.clientY);
      } else {
        console.log('[Click Detection SDK] ✓ Click verified as legitimate');
      }
    } catch (error) {
      console.error('[Click Detection SDK] Failed to send click:', error);
    }
  }, true); // Use capture phase

  // Optional: Show visual warning for suspicious clicks
  function showSuspiciousClickWarning(x, y) {
    const warning = document.createElement('div');
    warning.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      width: 40px;
      height: 40px;
      border: 3px solid red;
      border-radius: 50%;
      pointer-events: none;
      z-index: 999999;
      animation: pulse-warning 0.6s ease-out;
    `;

    // Add animation
    if (!document.getElementById('sdk-warning-styles')) {
      const style = document.createElement('style');
      style.id = 'sdk-warning-styles';
      style.textContent = `
        @keyframes pulse-warning {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(warning);
    setTimeout(() => warning.remove(), 600);
  }

  console.log('[Click Detection SDK] Monitoring active');
})();
