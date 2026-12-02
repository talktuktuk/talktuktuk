/**
 * TALK TUK TUK PREMIUM LICENSE SYSTEM
 * Individual and Duo licences and device management
 */

const PremiumLicense = {

  price: '$4.99',

  plans: {
    individual: { price: '$4.99', device_limit: 1 },
    duo: { price: '$7.99', device_limit: 2 }
  },

  storageKey: 'ttt_premium_unlocked',

  codeStorageKey: 'ttt_premium_code',

  deviceStorageKey: 'ttt_device_id',

  getDeviceId: function() {

    let deviceId = localStorage.getItem(
      this.deviceStorageKey
    );

    if (!deviceId) {

      deviceId = crypto.randomUUID();

      localStorage.setItem(
        this.deviceStorageKey,
        deviceId
      );

    }

    return deviceId;
  },

  getDeviceName: function() {

    const ua = navigator.userAgent;

    if (/iPad/i.test(ua)) return 'iPad';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/Android/i.test(ua)) return 'Android device';
    if (/Windows/i.test(ua)) return 'Windows computer';
    if (/Macintosh/i.test(ua)) return 'Mac computer';
    if (/Linux/i.test(ua)) return 'Linux computer';

    return 'Other device';
  },

  isEnabled: function() {
    return true;
  },

  isUnlocked: function() {
  return localStorage.getItem(this.storageKey) === 'true' &&
    Boolean(this.getStoredCode() || this.getRecoveryCode());
},

  getStoredCode: function() {
    return localStorage.getItem(this.codeStorageKey);
  },

  getRecoveryCode: function() {
    return localStorage.getItem('ttt_recovery_code');
  },

  normalizeRecoveryCode: function(recoveryCode) {

    return String(recoveryCode || '')
      .toUpperCase()
      .replace(/[\s-]/g, '');

  },

  verifyCode: async function(accessCode) {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    if (!accessCode) {
      return {
        success: false,
        message: t(
          'Please enter your access code.',
          'សូមបញ្ចូលលេខកូដចូលប្រើរបស់អ្នក។'
        )
      };
    }

    const code = accessCode.trim();

    try {

      const { data, error } =
        await supabaseClient.functions.invoke(
          'verify-access-code',
          {
            body: {
              access_code: code
            }
          }
        );

      if (error) {

        console.error('Supabase error:', error);

        return {
          success: false,
          message: t(
            'Unable to check your access code. Please try again.',
            'មិនអាចពិនិត្យលេខកូដចូលប្រើរបស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'
          )
        };
      }

      if (!data || !data.success || !data.premium_active) {

        return {
          success: false,
          message: t(
            'Invalid access code.',
            'លេខកូដចូលប្រើមិនត្រឹមត្រូវ។'
          )
        };
      }

      localStorage.setItem(this.storageKey, 'true');
      localStorage.setItem(this.codeStorageKey, code);
      localStorage.removeItem('ttt_recovery_code');

      window.dispatchEvent(
        new CustomEvent('premiumUpdated', {
          detail: {
            action: 'unlocked'
          }
        })
      );

      return {
        success: true,
        message: t(
          'Premium unlocked successfully!',
          'បានដោះសោឃ្លាពិសេសដោយជោគជ័យ!'
        )
      };

    } catch (err) {

      console.error('Premium verification error:', err);

      return {
        success: false,
        message: t(
          'Something went wrong. Please try again.',
          'មានបញ្ហាកើតឡើង។ សូមព្យាយាមម្តងទៀត។'
        )
      };
    }
  },
 restoreWithRecoveryCode: async function(recoveryCode) {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const code = this.normalizeRecoveryCode(recoveryCode);

    if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/.test(code)) {

      return {
        success: false,
        message: t(
          'Please enter a valid recovery code.',
          'សូមបញ្ចូលលេខកូដស្ដារសិទ្ធិដែលត្រឹមត្រូវ។'
        )
      };
    }

    try {

      const { data, error } =
        await supabaseClient.functions.invoke(
          'verify-premium',
          {
            body: {
              recovery_code: code,
              device_id: this.getDeviceId(),
              device_name: this.getDeviceName()
            }
          }
        );

      let response = data;

      if (error && error.context instanceof Response) {

        try {
          response = await error.context.json();
        } catch {
          response = null;
        }
      }

      if (response && response.device_limit_reached) {

        return {
          success: false,
          device_limit_reached: true,
          device_limit: response.device_limit,
          message: isEnglish
            ? 'អ្នកបានប្រើឧបករណ៍គ្រប់ចំនួនដែលកញ្ចប់ពិសេសអនុញ្ញាតហើយ។ សូមដកឧបករណ៍ចាស់មួយចេញ ដើម្បីបើកសិទ្ធិលើឧបករណ៍នេះ។'
            : response.message ||
              'Your Premium device limit has been reached. Remove an old device to activate this one.'
        };
      }

      if (
        error ||
        !response ||
        !response.success ||
        !response.premium_active
      ) {

        return {
          success: false,
          message: isEnglish
            ? 'មិនអាចស្ដារសិទ្ធិពិសេសបានទេ។ សូមពិនិត្យលេខកូដស្ដារសិទ្ធិ និងការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក។'
            : response?.message ||
              'Unable to restore Premium. Check your recovery code and internet connection.'
        };
      }

      localStorage.setItem(this.storageKey, 'true');
      localStorage.setItem('ttt_recovery_code', code);
      localStorage.removeItem(this.codeStorageKey);

      window.dispatchEvent(
        new CustomEvent('premiumUpdated', {
          detail: {
            action: 'unlocked'
          }
        })
      );

      return {
        success: true,
        device_limit: response.device_limit,
        message: t(
          'Premium restored successfully!',
          'បានស្ដារសិទ្ធិពិសេសដោយជោគជ័យ!'
        )
      };

    } catch (err) {

      return {
        success: false,
        message: t(
          'Unable to connect. Please try again.',
          'មិនអាចតភ្ជាប់បានទេ។ សូមព្យាយាមម្តងទៀត។'
        )
      };
    }
  },
 revalidateDevice: async function() {

    if (!this.isUnlocked() || !navigator.onLine) {
      return;
    }

    const code = this.getRecoveryCode();

    if (!code) {
      return;
    }

    const result = await this.listDevices(code);

    if (!result.success || !Array.isArray(result.devices)) {
      return;
    }

    const currentId = this.getDeviceId().toLowerCase();

    const registered = result.devices.some(
      device => device.device_id.toLowerCase() === currentId
    );

    if (!registered) {
      this.clearAccess();
    }
  },

  // ===== DEVICE MANAGEMENT =====

   manageDevices: async function(
    action,
    recoveryCode,
    deviceId = null
  ) {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const code = this.normalizeRecoveryCode(recoveryCode);

    if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/.test(code)) {

      return {
        success: false,
        message: t(
          'Please enter a valid recovery code.',
          'សូមបញ្ចូលលេខកូដស្ដារសិទ្ធិដែលត្រឹមត្រូវ។'
        )
      };
    }

    if (action !== 'list' && action !== 'remove') {

      return {
        success: false,
        message: t(
          'Invalid device management action.',
          'សកម្មភាពគ្រប់គ្រងឧបករណ៍មិនត្រឹមត្រូវ។'
        )
      };
    }

    try {

      const body = {
        action: action,
        recovery_code: code
      };

      if (action === 'remove') {

        if (
          typeof deviceId !== 'string' ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(deviceId)
        ) {

          return {
            success: false,
            message: t(
              'Invalid device identifier.',
              'លេខសម្គាល់ឧបករណ៍មិនត្រឹមត្រូវ។'
            )
          };
        }

        body.device_id = deviceId.toLowerCase();
      }

      const { data, error } =
        await supabaseClient.functions.invoke(
          'manage-premium-devices',
          {
            body: body
          }
        );

      let response = data;

      if (error && error.context instanceof Response) {

        try {
          response = await error.context.json();
        } catch {
          response = null;
        }
      }

      if (error || !response || !response.success) {

        return {
          success: false,
          message: isEnglish
            ? 'មិនអាចគ្រប់គ្រងឧបករណ៍បានទេ។ សូមព្យាយាមម្តងទៀត។'
            : response?.message ||
              'Unable to manage devices. Please try again.'
        };
      }

      if (isEnglish) {
        return {
          ...response,
          message: action === 'remove'
            ? 'បានដកឧបករណ៍ចេញដោយជោគជ័យ។'
            : 'បានបង្ហាញឧបករណ៍ដែលបានចុះឈ្មោះ។',
          ...(Array.isArray(response.devices) ? {
            devices: response.devices.map(device => ({
              ...device,
              device_name: ({
                'Android device': 'ឧបករណ៍ Android',
                'Windows computer': 'កុំព្យូទ័រ Windows',
                'Mac computer': 'កុំព្យូទ័រ Mac',
                'Linux computer': 'កុំព្យូទ័រ Linux',
                'Other device': 'ឧបករណ៍ផ្សេងទៀត'
              })[device.device_name] || device.device_name
            }))
          } : {})
        };
      }

      return response;

    } catch (err) {

      return {
        success: false,
        message: t(
          'Unable to connect. Please check your internet connection.',
          'មិនអាចតភ្ជាប់បានទេ។ សូមពិនិត្យការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក។'
        )
      };
    }
  },

  listDevices: async function(recoveryCode) {

    return await this.manageDevices(
      'list',
      recoveryCode
    );
  },

  removeDevice: async function(recoveryCode, deviceId) {

    const result = await this.manageDevices(
      'remove',
      recoveryCode,
      deviceId
    );

    if (
      result.success &&
      deviceId.toLowerCase() === this.getDeviceId().toLowerCase() &&
      this.normalizeRecoveryCode(this.getRecoveryCode()) ===
        this.normalizeRecoveryCode(recoveryCode)
    ) {

      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.codeStorageKey);
      localStorage.removeItem('ttt_recovery_code');

    }

    return result;
  },

  // ===== EXISTING PREMIUM FEATURES =====

  hasAccess: function() {
    return this.isUnlocked();
  },

  hasAccessToPack: function(packId) {
    return this.isUnlocked();
  },

  needsPayment: function(phraseId) {

    if (!this.isEnabled()) {
      return null;
    }

    if (this.isUnlocked()) {
      return null;
    }

    return {
      premium: true,
      phraseId: phraseId
    };
  },

  addLicense: function() {

    localStorage.setItem(this.storageKey, 'true');

    window.dispatchEvent(
      new CustomEvent('premiumUpdated', {
        detail: {
          action: 'unlocked'
        }
      })
    );
  },

  restorePurchases: function() {

    if (this.isUnlocked()) {

      return {
        success: true,
        message: window.learningLang === 'english'
          ? 'ឧបករណ៍នេះមានសិទ្ធិប្រើឃ្លាពិសេសរួចហើយ។'
          : 'Premium is already unlocked on this device.'
      };
    }

    return {
      success: false,
      message: window.learningLang === 'english'
        ? 'សូមបញ្ចូលលេខកូដស្ដារសិទ្ធិរបស់អ្នក។'
        : 'Please enter your Premium recovery code.'
    };
  },

  getPurchaseStatus: function() {

    return {
      enabled: true,
      unlocked: this.isUnlocked(),
      price: this.price
    };
  },

  clearAccess: function() {

    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.codeStorageKey);
    localStorage.removeItem('ttt_recovery_code');

    window.dispatchEvent(
      new CustomEvent('premiumUpdated', {
        detail: {
          action: 'locked'
        }
      })
    );
  }

};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PremiumLicense;
}
