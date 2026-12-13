/**
 * TALK TUK TUK PREMIUM UI
 * Individual and Duo packages
 * Access is verified through Supabase
 */

const PremiumUI = {

   showManageDevices: function(initialCode = '') {
    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const existing = document.getElementById('ttt-premium-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ttt-premium-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px;box-sizing:border-box;';

    const content = document.createElement('div');
    content.style.cssText = 'background:white;color:#333;border-radius:20px;padding:20px;max-width:400px;width:100%;max-height:100%;overflow-y:auto;text-align:center;box-sizing:border-box;';

    content.innerHTML = `
      <img src="NEW_TTT_LOGO.png" alt="Talk Tuk Tuk" style="width:85px;height:85px;object-fit:contain;">

      <h2 style="color:#1565C0;">${t('Manage My Devices', 'គ្រប់គ្រងឧបករណ៍របស់ខ្ញុំ')}</h2>

      <p>${t('Use your recovery code to manage your registered devices.', 'ប្រើលេខកូដស្ដារសិទ្ធិរបស់អ្នក ដើម្បីគ្រប់គ្រងឧបករណ៍ដែលបានចុះឈ្មោះ។')}</p>

      <input type="password" autocomplete="off" aria-label="${t('Recovery code', 'លេខកូដស្ដារសិទ្ធិ')}" placeholder="${t('Enter recovery code', 'បញ្ចូលលេខកូដស្ដារសិទ្ធិ')}" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:8px;">

      <button type="button" data-action="list" style="width:100%;padding:12px;margin:10px 0;background:#FFD600;color:#222;border:0;border-radius:20px;">${t('Show My Devices', 'បង្ហាញឧបករណ៍របស់ខ្ញុំ')}</button>

      <div role="status" style="font-size:14px;margin:8px 0;"></div>

      <div data-devices></div>

      <button type="button" data-action="restore" hidden style="width:100%;padding:12px;margin:10px 0;background:#174B32;color:white;border:0;border-radius:20px;">${t('Activate This Device', 'បើកសិទ្ធិប្រើប្រាស់លើឧបករណ៍នេះ')}</button>

      <button type="button" data-action="close" style="width:100%;padding:12px;margin-top:10px;background:#eee;color:#333;border:0;border-radius:20px;">${t('Back to Talk Tuk Tuk', 'ត្រឡប់ទៅ Talk Tuk Tuk')}</button>`;

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    const input = content.querySelector('input');
    const status = content.querySelector('[role="status"]');
    const list = content.querySelector('[data-devices]');
    const show = content.querySelector('[data-action="list"]');
    const restore = content.querySelector('[data-action="restore"]');
    const close = content.querySelector('[data-action="close"]');

    input.value = initialCode || PremiumLicense.getRecoveryCode() || '';

    let busy = false;
    let verifiedCode = '';
    let currentRemoved = false;

    function setBusy(value) {
      busy = value;
      input.disabled = value;
      show.disabled = value;
      restore.disabled = value;
      list.querySelectorAll('button').forEach(b => b.disabled = value);
    }

    function finish() {
      if (busy) return;
      overlay.remove();
      if (currentRemoved) location.reload();
    }

    close.onclick = finish;

    input.oninput = function() {
      verifiedCode = '';
      list.replaceChildren();
      restore.hidden = true;
      status.textContent = '';
    };

    async function loadDevices(code) {

      list.replaceChildren();
      restore.hidden = true;
      verifiedCode = '';
      status.textContent = t('Checking devices...', 'កំពុងពិនិត្យឧបករណ៍...');

      const result = await PremiumLicense.listDevices(code);

      if (!result.success) {
        status.textContent = result.message;
        return;
      }

      const maximumDevices = Number(result.maximum_devices);

      if (maximumDevices !== 1 && maximumDevices !== 2) {
        status.textContent = t(
          'Unable to confirm your device allowance. Please try again.',
          'មិនអាចបញ្ជាក់ចំនួនឧបករណ៍ដែលអ្នកអាចប្រើបានទេ។ សូមព្យាយាមម្តងទៀត។'
        );
        return;
      }

      verifiedCode = code;

      const devices = Array.isArray(result.devices) ? result.devices : [];
      const currentId = PremiumLicense.getDeviceId().toLowerCase();

      const packageName = maximumDevices === 2
        ? t('Premium Duo', 'កញ្ចប់ពិសេសសម្រាប់ពីរនាក់')
        : t('Premium Individual', 'កញ្ចប់ពិសេសសម្រាប់ម្នាក់');

      status.textContent = isEnglish
        ? packageName + ' — បានចុះឈ្មោះ ' + devices.length + ' ក្នុងចំណោម ' + maximumDevices + ' ឧបករណ៍'
        : packageName + ' — ' + devices.length + ' of ' + maximumDevices + ' devices registered';

      devices.forEach(device => {

        const row = document.createElement('div');
        row.style.cssText = 'border:1px solid #ddd;border-radius:12px;padding:12px;margin:8px 0;text-align:left;';

        const name = document.createElement('strong');
        name.textContent = device.device_name || t('Unknown device', 'ឧបករណ៍មិនស្គាល់');

        const detail = document.createElement('p');
        const current = device.device_id === currentId;
        detail.textContent = current
          ? t('This device', 'ឧបករណ៍នេះ')
          : t('Registered device', 'ឧបករណ៍ដែលបានចុះឈ្មោះ');

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = t('Remove device', 'លុបឧបករណ៍');
        remove.style.cssText = 'padding:8px;color:#b71c1c;background:#fff;border:1px solid #b71c1c;border-radius:8px;';

        remove.onclick = async function() {

          if (busy || !confirm(t(
            'Remove ' + name.textContent + '? You can activate a replacement for free.',
            'លុប ' + name.textContent + '? អ្នកអាចប្តូរទៅឧបករណ៍ថ្មីដោយឥតគិតថ្លៃ។'
          ))) return;

          setBusy(true);

          try {

            const removed = await PremiumLicense.removeDevice(code, device.device_id);

            if (!removed.success) {
              status.textContent = removed.message;
              return;
            }

            if (current && !PremiumLicense.isUnlocked()) {
              currentRemoved = true;
            }

            await loadDevices(code);

          } finally {
            setBusy(false);
          }
        };

        row.append(name, detail, remove);
        list.appendChild(row);
      });

      restore.hidden =
        devices.length >= maximumDevices &&
        !devices.some(d => d.device_id === currentId);
    }

    show.onclick = async function() {

      if (busy) return;

      setBusy(true);

      try {
        await loadDevices(PremiumLicense.normalizeRecoveryCode(input.value));
      } finally {
        setBusy(false);
      }
    };

    restore.onclick = async function() {

      if (busy || !verifiedCode) return;

      setBusy(true);

      try {

        const result = await PremiumLicense.restoreWithRecoveryCode(verifiedCode);

        if (result.success) {
          location.reload();
          return;
        }

        status.textContent = result.message;

      } finally {
        setBusy(false);
      }
    };
  },

  // PAYMENT SUCCESS SCREEN
  // Real payment verification must happen on the server.

  showPaymentSuccess: function(recoveryCode, onStart, preview = false) {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const code = PremiumLicense.normalizeRecoveryCode(recoveryCode);

    if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/.test(code)) {
      throw new Error('Invalid recovery code');
    }

    if (!preview && typeof onStart !== 'function') {
      throw new Error('Payment completion handler required');
    }

    const existing = document.getElementById('ttt-premium-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ttt-premium-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px;box-sizing:border-box;';

    const content = document.createElement('div');
    content.style.cssText = 'background:white;color:#333;border-radius:20px;padding:20px;max-width:400px;width:100%;max-height:100%;overflow-y:auto;text-align:center;box-sizing:border-box;';

    content.innerHTML = `
      <img src="NEW_TTT_LOGO.png" alt="Talk Tuk Tuk" style="width:85px;height:85px;object-fit:contain;">

      <p data-preview hidden style="color:#a35b00;font-weight:bold;">${t('TEST PREVIEW — No payment taken', 'ការសាកល្បង — មិនមានការទូទាត់ប្រាក់ទេ')}</p>

      <h2 style="color:#174B32;">${t('✓ Payment Successful!', '✓ ការទូទាត់ប្រាក់បានជោគជ័យ!')}</h2>

      <strong>${t('Welcome to Talk Tuk Tuk Premium', 'សូមស្វាគមន៍មកកាន់ Talk Tuk Tuk ពិសេស')}</strong>

      <p>${t('Lifetime access to all 250+ phrases, interactive quizzes and offline learning.', 'ប្រើប្រាស់ឃ្លាទាំង ២៥០+ តេស្ត និងការរៀនដោយគ្មានអ៊ីនធឺណិតបានមួយជីវិត។')}</p>

      <strong>${t('Your Personal Recovery Code', 'លេខកូដស្ដារសិទ្ធិផ្ទាល់ខ្លួនរបស់អ្នក')}</strong>

      <input data-code readonly aria-label="${t('Your recovery code', 'លេខកូដស្ដារសិទ្ធិរបស់អ្នក')}" style="width:100%;box-sizing:border-box;text-align:center;font-size:24px;font-weight:bold;padding:12px;margin:10px 0;border:1px solid #ccc;border-radius:10px;">

      <button type="button" data-copy style="width:100%;padding:12px;background:#FFD600;color:#333;border:0;border-radius:20px;margin-bottom:8px;">${t('Copy Recovery Code', 'ចម្លងលេខកូដស្ដារសិទ្ធិ')}</button>

      <button type="button" data-save style="width:100%;padding:12px;background:#eee;color:#333;border:0;border-radius:20px;">${t('Save Recovery Code', 'រក្សាទុកលេខកូដស្ដារសិទ្ធិ')}</button>

<div role="status" style="font-size:13px;margin:8px 0;"></div>

      <p style="font-size:14px;">${t('Keep this code private and safe. You will need it to restore Premium or activate devices within your purchased package. You can replace an old device for free.', 'សូមរក្សាលេខកូដនេះជាសម្ងាត់ និងមានសុវត្ថិភាព។ អ្នកត្រូវការលេខកូដនេះដើម្បីស្ដារសិទ្ធិពិសេស ឬបើកសិទ្ធិប្រើប្រាស់លើឧបករណ៍តាមកញ្ចប់ដែលអ្នកបានទិញ។ អ្នកអាចប្តូរឧបករណ៍ចាស់ដោយឥតគិតថ្លៃ។')}</p>

      <label style="display:flex;align-items:center;gap:8px;text-align:left;">
        <input type="checkbox" data-confirm>
        ${t('I have saved my recovery code', 'ខ្ញុំបានរក្សាទុកលេខកូដស្ដារសិទ្ធិរបស់ខ្ញុំហើយ')}
      </label>


      <button type="button" data-start disabled style="width:100%;padding:14px;background:#174B32;color:white;border:0;border-radius:20px;opacity:.5;">${t('Start Learning', 'ចាប់ផ្តើមរៀន')}</button>`;

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    const field = content.querySelector('[data-code]');
    const status = content.querySelector('[role="status"]');
    const confirmSaved = content.querySelector('[data-confirm]');
    const start = content.querySelector('[data-start]');

    field.value = code;

    content.querySelector('[data-preview]').hidden = !preview;

    content.querySelector('[data-copy]').onclick = async function() {

      try {
        await navigator.clipboard.writeText(code);
        status.textContent = t(
          'Recovery code copied.',
          'បានចម្លងលេខកូដស្ដារសិទ្ធិរួចហើយ។'
        );
      } catch {
        field.focus();
        field.select();
        status.textContent = t(
          'Select and copy the recovery code manually.',
          'សូមជ្រើសរើស និងចម្លងលេខកូដស្ដារសិទ្ធិដោយខ្លួនឯង។'
        );
      }
    };

    content.querySelector('[data-save]').onclick = function() {

      const blob = new Blob([
        (preview ? t(
          'TEST PREVIEW — Not a valid purchase\n',
          'ការសាកល្បង — មិនមែនជាការទិញពិតប្រាកដទេ\n'
        ) : '') +
        t(
          'Talk Tuk Tuk Premium\nRecovery code: ',
          'Talk Tuk Tuk ពិសេស\nលេខកូដស្ដារសិទ្ធិ: '
        ) +
        code +
        t(
          '\nKeep this code private and safe.\n',
          '\nសូមរក្សាលេខកូដនេះជាសម្ងាត់ និងមានសុវត្ថិភាព។\n'
        )
      ], {type:'text/plain;charset=utf-8'});

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'Talk-Tuk-Tuk-Recovery-Code.txt';

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 30000);

      status.textContent = t(
        'Check your downloads for the recovery code file.',
        'សូមពិនិត្យឯកសារដែលបានទាញយក ដើម្បីរកលេខកូដស្ដារសិទ្ធិ។'
      );
    };

    confirmSaved.onchange = function() {
      start.disabled = !confirmSaved.checked;
      start.style.opacity = confirmSaved.checked ? '1' : '.5';
    };

    start.onclick = async function() {

      if (!confirmSaved.checked || start.disabled) return;

      if (preview) {
        overlay.remove();
        return;
      }

      start.disabled = true;
      confirmSaved.disabled = true;

      try {

        await onStart();
        overlay.remove();

      } catch {

        status.textContent = t(
          'Unable to finish activation. Please try again.',
          'មិនអាចបញ្ចប់ការបើកសិទ្ធិប្រើប្រាស់បានទេ។ សូមព្យាយាមម្តងទៀត។'
        );
        confirmSaved.disabled = false;
        start.disabled = false;
      }
    };
  },
  // PREMIUM PACKAGE SELECTION

   showPaymentPrompt: function() {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const existing = document.getElementById('ttt-premium-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ttt-premium-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px;box-sizing:border-box;';

    const content = document.createElement('div');
    content.style.cssText = 'background:white;color:#333;border-radius:20px;padding:20px;max-width:400px;width:100%;max-height:100%;overflow-y:auto;text-align:center;box-sizing:border-box;';

    content.innerHTML = `
      <img src="NEW_TTT_LOGO.png" alt="Talk Tuk Tuk" style="width:85px;height:85px;object-fit:contain;border-radius:50%;">

      <h2 style="font-family:Fredoka One,cursive;color:#1565C0;margin:8px 0;">${t('Unlock Premium', 'ដោះសោឃ្លាពិសេស')}</h2>

      <div style="font-size:16px;font-weight:bold;">${t('200+ additional video phrases', 'វីដេអូឃ្លាបន្ថែម ២០០+ ឃ្លា')}</div>

      <p style="font-size:13px;">${t('Choose your Premium package', 'ជ្រើសរើសកញ្ចប់ពិសេសរបស់អ្នក')}</p>

      <label data-plan-card="individual" style="display:block;border:2px solid #174B32;background:#f0f8f2;border-radius:14px;padding:14px;margin:10px 0;text-align:left;cursor:pointer;">

        <input type="radio" name="ttt-plan" value="individual" checked>

        <strong style="color:#174B32;">${t('Premium Individual', 'កញ្ចប់ពិសេសម្នាក់')}</strong>

        <span style="float:right;font-size:22px;font-weight:bold;color:#1565C0;">$4.99</span>

        <div style="font-size:14px;margin:8px 0 0 24px;">
          ${t('1 device', '១ ឧបករណ៍')}<br>
          ${t('All 250+ phrases', 'ឃ្លាទាំង ២៥០+')}<br>
          ${t('Lifetime access', 'ប្រើបានមួយជីវិត')}
        </div>

      </label>

      <label data-plan-card="duo" style="display:block;border:2px solid #ddd;background:white;border-radius:14px;padding:14px;margin:10px 0;text-align:left;cursor:pointer;">

        <input type="radio" name="ttt-plan" value="duo">

        <strong style="color:#174B32;">${t('Premium Duo', 'កញ្ចប់ពិសេសពីរនាក់')}</strong>

        <span style="float:right;font-size:22px;font-weight:bold;color:#1565C0;">$7.99</span>

        <div style="font-size:14px;margin:8px 0 0 24px;">
          ${t('Any 2 supported devices', 'ឧបករណ៍ដែលអាចប្រើកម្មវិធីនេះបានចំនួន ២')}<br>
          ${t('All 250+ phrases', 'ឃ្លាទាំង ២៥០+')}
          ${t('Lifetime access', 'ប្រើបានមួយជីវិត')}<br>

          <strong style="color:#174B32;">${t('Save $1.99 compared with two Individual plans', 'សន្សំបាន $1.99 បើធៀបនឹងការទិញកញ្ចប់ម្នាក់ចំនួនពីរ')}</strong><br>

          ${t('Share with a partner or friend, or learn across your own mobile, laptop or tablet.', 'ចែករំលែកជាមួយដៃគូ ឬមិត្តភក្តិ ឬរៀនតាមទូរស័ព្ទ កុំព្យូទ័រ ឬថេប្លេតរបស់អ្នក។')}
        </div>

      </label>

      <div style="font-size:13px;line-height:1.7;margin:12px 0;">
        ✓ ${t('Interactive quizzes', 'តេស្តអន្តរកម្ម')}<br>
        ✓ ${t('Offline learning', 'រៀនដោយគ្មានអ៊ីនធឺណិត')}<br>
        ✓ ${t('Free device replacement', 'ប្តូរឧបករណ៍ដោយឥតគិតថ្លៃ')}<br>
        ✓ ${t('No subscriptions or advertisements', 'គ្មានការបង់ប្រចាំខែ ឬការផ្សាយពាណិជ្ជកម្ម')}
      </div>

      <div style="font-size:12px;margin-bottom:15px;">${t('USD · One-time payment · Lifetime access', 'ដុល្លារអាមេរិក · បង់តែម្តង · ប្រើបានមួយជីវិត')}</div>

      <div style="border:1px solid #ddd;border-radius:12px;padding:12px;text-align:left;font-size:13px;">

        <strong>${t('Stay connected with Talk Tuk Tuk', 'រក្សាទំនាក់ទំនងជាមួយ Talk Tuk Tuk')}</strong>

        <p style="margin:6px 0 10px;">${t('Be the first to hear about new phrases, app updates and exciting new features.', 'ទទួលព័ត៌មានមុនគេអំពីឃ្លាថ្មីៗ ការធ្វើបច្ចុប្បន្នភាពកម្មវិធី និងមុខងារថ្មីៗ។')}</p>

        <input id="ttt-purchase-email" type="email" autocomplete="email" aria-label="${t('Email address (optional)', 'អាសយដ្ឋានអ៊ីមែល (មិនចាំបាច់)')}" placeholder="${t('Enter your email address (optional)', 'បញ្ចូលអ៊ីមែលរបស់អ្នក (មិនចាំបាច់)')}" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #ccc;border-radius:8px;font-size:16px;">

        <label style="display:flex;align-items:flex-start;gap:8px;margin-top:10px;">
          <input id="ttt-marketing-consent" type="checkbox" style="width:18px;height:18px;flex-shrink:0;">
          ${t("I'd like to receive email updates.", 'ខ្ញុំចង់ទទួលព័ត៌មានថ្មីៗតាមអ៊ីមែល។')}
        </label>

        <div style="font-size:12px;color:#666;margin-top:6px;">${t('No spam. Unsubscribe at any time.', 'គ្មានអ៊ីមែលរំខាន។ អាចឈប់ទទួលព័ត៌មានបានគ្រប់ពេល។')}</div>

<button type="button" id="ttt-subscribe-email" style="width:100%;background:#156534;color:white;border:0;border-radius:10px;padding:12px;font-size:15px;font-weight:bold;cursor:pointer;margin-top:10px;">
  ${t('Subscribe to Updates', 'ចុះឈ្មោះទទួលព័ត៌មានថ្មីៗ')}
</button>

<div id="ttt-subscribe-message" role="status" style="font-size:13px;margin-top:8px;text-align:center;"></div>

      </div>

      <button type="button" id="ttt-buy-premium" style="width:100%;background:#FFD600;color:#1a1a2e;border:0;border-radius:30px;padding:14px;font-family:Fredoka One,cursive;font-size:18px;cursor:pointer;margin-top:14px;">${t('Proceed to Payment', 'បន្តទៅការទូទាត់ប្រាក់')} – $4.99</button>

      <div id="ttt-purchase-message" role="status" style="font-size:13px;color:#555;margin-top:8px;">${t('Payments coming soon', 'ការទូទាត់ប្រាក់នឹងមានក្នុងពេលឆាប់ៗនេះ')}</div>

      <div style="text-align:center;font-size:11px;line-height:1.8;margin:12px 0;">

        <a href="privacy.html" target="_blank" rel="noopener" style="color:#1565C0;">${t('Privacy Policy', 'គោលការណ៍ឯកជនភាព')}</a>

        <span style="color:#999;"> | </span>

        <a href="terms.html" target="_blank" rel="noopener" style="color:#1565C0;">${t('Terms & Conditions', 'លក្ខខណ្ឌប្រើប្រាស់')}</a>

        <span style="color:#999;"> | </span>

        <a href="refund.html" target="_blank" rel="noopener" style="color:#1565C0;">${t('Refund Policy', 'គោលការណ៍សងប្រាក់វិញ')}</a>

      </div>

      <button type="button" onclick="PremiumUI.showManageDevices()" style="width:100%;background:none;border:0;color:#1565C0;padding:10px;cursor:pointer;">${t('Restore Premium / Manage My Devices', 'ស្ដារសិទ្ធិពិសេស / គ្រប់គ្រងឧបករណ៍របស់ខ្ញុំ')}</button>

      <button type="button" onclick="PremiumUI.showAccessCodeBox()" style="width:100%;background:none;border:0;color:#1565C0;padding:10px;cursor:pointer;">${t('Beta Tester Access', 'សិទ្ធិចូលប្រើសម្រាប់អ្នកសាកល្បង')}</button>

      <button type="button" onclick="this.parentElement.parentElement.remove()" style="width:100%;background:#eee;color:#333;border:0;border-radius:30px;padding:12px;cursor:pointer;">${t('Cancel', 'បោះបង់')}</button>
    `;

    let selectedPlan = 'individual';

const subscribeButton = content.querySelector('#ttt-subscribe-email');
const subscribeMessage = content.querySelector('#ttt-subscribe-message');

subscribeButton.onclick = async function() {

  const email = content.querySelector('#ttt-purchase-email').value.trim();
  const consent = content.querySelector('#ttt-marketing-consent').checked;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Please enter a valid email address.',
      'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលត្រឹមត្រូវ។'
    );
    return;
  }

  if (!consent) {
    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Please tick the consent box.',
      'សូមធីកប្រអប់យល់ព្រម។'
    );
    return;
  }

  subscribeButton.disabled = true;
  subscribeMessage.style.color = '#555';
  subscribeMessage.textContent = t(
    'Subscribing...',
    'កំពុងចុះឈ្មោះ...'
  );

  try {

    const { data, error } = await supabaseClient.functions.invoke(
      'subscribe-email',
      {
        body: {
          email: email,
          marketing_consent: true
        }
      }
    );

    if (error || !data?.success) {
      throw new Error('Subscription failed');
    }

    subscribeMessage.style.color = '#156534';
    subscribeMessage.textContent = t(
      '✓ Thank you for subscribing!',
      '✓ អរគុណសម្រាប់ការចុះឈ្មោះ!'
    );

  } catch {

    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Unable to subscribe. Please try again.',
      'មិនអាចចុះឈ្មោះបានទេ។ សូមព្យាយាមម្តងទៀត។'
    );

  } finally {
    subscribeButton.disabled = false;
  }
};

const subscribeButton = content.querySelector('#ttt-subscribe-email');
const subscribeMessage = content.querySelector('#ttt-subscribe-message');

subscribeButton.onclick = async function() {

  const email = content.querySelector('#ttt-purchase-email').value.trim();
  const consent = content.querySelector('#ttt-marketing-consent').checked;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Please enter a valid email address.',
      'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលត្រឹមត្រូវ។'
    );
    return;
  }

  if (!consent) {
    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Please tick the consent box.',
      'សូមធីកប្រអប់យល់ព្រម។'
    );
    return;
  }

  subscribeButton.disabled = true;
  subscribeMessage.style.color = '#555';
  subscribeMessage.textContent = t(
    'Subscribing...',
    'កំពុងចុះឈ្មោះ...'
  );

  try {

    const { data, error } = await supabaseClient.functions.invoke(
      'subscribe-email',
      {
        body: {
          email: email,
          marketing_consent: true
        }
      }
    );

    if (error || !data?.success) {
      throw new Error('Subscription failed');
    }

    subscribeMessage.style.color = '#156534';
    subscribeMessage.textContent = t(
      '✓ Thank you for subscribing!',
      '✓ អរគុណសម្រាប់ការចុះឈ្មោះ!'
    );

  } catch {

    subscribeMessage.style.color = '#C62828';
    subscribeMessage.textContent = t(
      'Unable to subscribe. Please try again.',
      'មិនអាចចុះឈ្មោះបានទេ។ សូមព្យាយាមម្តងទៀត។'
    );

  } finally {
    subscribeButton.disabled = false;
  }
};

    const buyButton = content.querySelector('#ttt-buy-premium');
    const message = content.querySelector('#ttt-purchase-message');

    content.querySelectorAll('input[name="ttt-plan"]').forEach(input => {

      input.onchange = function() {

        selectedPlan = this.value;

        const plan = PremiumLicense.plans[selectedPlan];

        buyButton.textContent = t('Proceed to Payment', 'បន្តទៅការទូទាត់ប្រាក់') + ' – ' + plan.price;

        content.querySelectorAll('[data-plan-card]').forEach(card => {

          const selected = card.dataset.planCard === selectedPlan;

          card.style.borderColor = selected ? '#174B32' : '#ddd';
          card.style.background = selected ? '#f0f8f2' : 'white';

        });

        message.textContent = t('Payments coming soon', 'ការទូទាត់ប្រាក់នឹងមានក្នុងពេលឆាប់ៗនេះ');
      };
    });

    buyButton.onclick = function() {

      // Payments remain disabled until ABA PayWay is connected.

      message.textContent = t(
        'Payments are not yet available. No payment has been taken.',
        'មិនទាន់អាចទូទាត់ប្រាក់បាននៅឡើយទេ។ មិនមានការកាត់ប្រាក់ពីអ្នកទេ។'
      );
    };

    overlay.appendChild(content);

    overlay.onclick = function(e) {
      if (e.target === overlay) overlay.remove();
    };

    document.body.appendChild(overlay);
  },
  // TESTER ACCESS CODE

  showAccessCodeBox: function() {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const existing = document.querySelector('#ttt-premium-overlay');

    if (existing) {
      existing.remove();
    }

    const overlay = document.createElement('div');
    overlay.id = 'ttt-premium-overlay';

    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      padding: 20px;
    `;

    const content = document.createElement('div');

    content.style.cssText = `
      background:white;
      border-radius:20px;
      padding:28px;
      max-width:400px;
      width:100%;
      text-align:center;
      box-sizing:border-box;
    `;

    content.innerHTML = `
      <div style="font-size:48px;margin-bottom:10px;">🔑</div>

      <div style="font-family:Fredoka One,cursive;font-size:24px;color:#1565C0;margin-bottom:10px;">
        ${t('Enter Your Access Code', 'បញ្ចូលលេខកូដចូលប្រើរបស់អ្នក')}
      </div>

      <div style="font-size:14px;color:#666;margin-bottom:18px;">
        ${t('Enter your tester access code. For a paid Premium purchase, use your recovery code.', 'បញ្ចូលលេខកូដសម្រាប់អ្នកសាកល្បង។ ប្រសិនបើអ្នកបានទិញកញ្ចប់ពិសេស សូមប្រើលេខកូដស្ដារសិទ្ធិរបស់អ្នក។')}
      </div>

      <input
        id="ttt-premium-code"
        type="text"
        placeholder="${t('Enter access code', 'បញ្ចូលលេខកូដចូលប្រើ')}"
        autocomplete="off"
        style="width:100%;box-sizing:border-box;padding:14px;border:2px solid #ddd;border-radius:12px;font-size:16px;text-align:center;margin-bottom:12px;"
      >

      <div id="ttt-premium-message" style="min-height:22px;font-size:13px;margin-bottom:12px;"></div>

      <button
        id="ttt-premium-verify"
        onclick="PremiumUI.verifyAccessCode()"
        style="width:100%;background:linear-gradient(135deg,#FFD700,#FFA500);color:white;border:none;border-radius:30px;padding:14px;font-family:Fredoka One,cursive;font-size:17px;font-weight:700;cursor:pointer;margin-bottom:10px;"
      >
        ${t('🔓 Unlock Premium', '🔓 ដោះសោឃ្លាពិសេស')}
      </button>

      <button
        onclick="this.parentElement.parentElement.remove()"
        style="width:100%;background:#eee;color:#333;border:none;border-radius:30px;padding:12px;font-size:14px;cursor:pointer;"
      >
        ${t('Cancel', 'បោះបង់')}
      </button>
    `;

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    setTimeout(function() {

      const input = document.getElementById('ttt-premium-code');

      if (input) input.focus();

    }, 100);
  },

  // VERIFY TESTER ACCESS CODE

  verifyAccessCode: async function() {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    const input = document.getElementById('ttt-premium-code');
    const message = document.getElementById('ttt-premium-message');
    const button = document.getElementById('ttt-premium-verify');

    if (!input || !message || !button) {
      return;
    }

    const code = input.value.trim();

    if (!code) {

      message.textContent = t(
        'Please enter your access code.',
        'សូមបញ្ចូលលេខកូដចូលប្រើរបស់អ្នក។'
      );

      message.style.color = '#d32f2f';

      return;
    }

    button.disabled = true;
    button.textContent = t('Checking...', 'កំពុងពិនិត្យ...');
    message.textContent = '';

    const result = await PremiumLicense.verifyCode(code);

    if (result.success) {

      message.textContent = t(
        '✅ Premium unlocked successfully!',
        '✅ បានដោះសោឃ្លាពិសេសដោយជោគជ័យ!'
      );

      message.style.color = '#2e7d32';

      setTimeout(function() {
        location.reload();
      }, 1200);

    } else {

      message.textContent = '❌ ' + result.message;
      message.style.color = '#d32f2f';

      button.disabled = false;
      button.textContent = t(
        '🔓 Unlock Premium',
        '🔓 ដោះសោឃ្លាពិសេស'
      );
    }
  },
  // CHECK PREMIUM ACCESS

  checkPhraseAccess: function(phraseId) {

    const payment = PremiumLicense.needsPayment(phraseId);

    if (payment) {

      this.showPaymentPrompt();

      return false;
    }

    return true;
  },

  // RENDER PREMIUM SECTION

  renderPremiumSection: function() {

    const isEnglish = window.learningLang === 'english';
    const t = (en, km) => isEnglish ? km : en;

    if (!PremiumLicense.isEnabled()) {
      return '';
    }

    if (PremiumLicense.isUnlocked()) {

      return `
        <div style="margin:14px 12px 0;background:white;border-radius:16px;padding:20px;box-shadow:0 4px 24px rgba(0,0,0,0.35);text-align:center;">

          <div style="font-size:42px;">⭐</div>

          <div style="font-family:Fredoka One,cursive;font-size:24px;color:#2e7d32;margin:8px 0;">
            ${t('Premium Unlocked', 'បានដោះសោឃ្លាពិសេស')}
          </div>

          <div style="font-size:13px;color:#555;">
            ${t('You have access to all Premium phrases.', 'អ្នកអាចប្រើឃ្លាពិសេសទាំងអស់បាន។')}
          </div>

        </div>
      `;
    }

    return `
      <div style="margin:14px 12px 0;background:white;border-radius:16px;padding:20px;box-shadow:0 4px 24px rgba(0,0,0,0.35);text-align:center;">

        <div style="font-size:48px;margin-bottom:10px;">⭐</div>

        <div style="font-family:Fredoka One,cursive;font-size:27px;color:#1565C0;margin-bottom:8px;">
          ${t('Talk Tuk Tuk Premium', 'Talk Tuk Tuk ពិសេស')}
        </div>

        <div style="font-size:14px;color:#555;line-height:1.6;margin-bottom:15px;">
          ${t('Unlock 200+ additional video phrases.', 'ដោះសោវីដេអូឃ្លាបន្ថែម ២០០+ ឃ្លា។')}
        </div>

        <div style="font-size:18px;font-weight:700;color:#1565C0;margin-bottom:15px;">
          ${t('Individual $4.99 · Duo $7.99', 'ម្នាក់ $4.99 · ពីរនាក់ $7.99')}
        </div>

        <button
          onclick="PremiumUI.showPaymentPrompt()"
          style="width:100%;background:linear-gradient(135deg,#FFD700,#FFA500);color:white;border:none;border-radius:30px;padding:14px;font-family:Fredoka One,cursive;font-size:17px;font-weight:700;cursor:pointer;"
        >
          ${t('⭐ Choose Your Premium Package', '⭐ ជ្រើសរើសកញ្ចប់ពិសេសរបស់អ្នក')}
        </button>

        <div style="margin-top:12px;font-size:11px;color:#777;">
          ${t('Lifetime access • No subscription • No ads', 'ប្រើបានមួយជីវិត • គ្មានការបង់ប្រចាំខែ • គ្មានការផ្សាយពាណិជ្ជកម្ម')}
        </div>

      </div>
    `;
  },

  // PREMIUM UPDATED

  onPremiumUpdated: function(event) {

    location.reload();
  }
};

// LISTEN FOR PREMIUM UNLOCK

if (typeof window !== 'undefined') {

  window.addEventListener(
    'premiumUpdated',
    function(e) {
      PremiumUI.onPremiumUpdated(e);
    }
  );

}

// EXPORT IF USING MODULES

if (typeof module !== 'undefined' && module.exports) {

  module.exports = PremiumUI;

}
