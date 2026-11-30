// TALK TUK TUK – GOOGLE PLAY BILLING

const GooglePlayBilling = {

  enabled: false,

  packageName: 'io.github.talktuktuk.twa',

  products: {
    individual: 'ttt_premium_individual',
    duo: 'ttt_premium_duo'
  },

  isAvailable: async function() {

    if (!this.enabled) return false;

    if (typeof window.getDigitalGoodsService !== 'function') {
      return false;
    }

    try {

      const service = await window.getDigitalGoodsService(
        'https://play.google.com/billing'
      );

      return !!service;

    } catch {
      return false;
    }
  }
};
