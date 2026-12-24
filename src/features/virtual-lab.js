import { $ } from '../lib/dom.js';
import { readStorage, saveStorage } from '../lib/storage.js';
import { auth, supabase } from '../lib/supabase.js';
import { onForm } from '../ui/forms.js';
import { toast } from '../ui/toast.js';

export async function initVirtualLab() {
  const form = $('#lab-prompt');
  if (!form) return;
  const local = readStorage('corelab-local-history', []);
  if (local.length) {
    $('#lab-recent').replaceChildren();
    local.slice(0, 5).forEach((item) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = item.title;
      a.href = './simulation.html';
      a.addEventListener('click', () => saveStorage('corelab-problem', item.prompt));
      li.append(a);
      $('#lab-recent').append(li);
    });
  }
  onForm('#lab-prompt', async (data) => {
    const prompt = data.get('problem').trim();
    if (!prompt) return;
    saveStorage('corelab-problem', prompt);
    const title = prompt.length > 70 ? prompt.slice(0, 67) + '…' : prompt;
    saveStorage('corelab-local-history', [{ title, prompt }, ...local].slice(0, 30));
    try {
      const user = await auth.user();
      if (user) {
        const { error } = await supabase.from('lab_sessions').insert({ user_id: user.id, title, prompt });
        if (error) throw error;
      }
    } catch {
      toast('Đề bài đã lưu trên thiết bị; chưa đồng bộ được lên tài khoản.');
    }
    location.assign('./simulation.html');
  });
}
