export function validateRegistration({ fullName, username, email, password, confirmation }) {
  if (!fullName || fullName.trim().length < 2 || fullName.trim().length > 120)
    throw new Error('Họ và tên cần từ 2 đến 120 ký tự.');
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username || ''))
    throw new Error('Tên tài khoản cần 3–30 chữ cái không dấu, số hoặc dấu gạch dưới.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) throw new Error('Email chưa hợp lệ.');
  if (!password || password.length < 8 || password.length > 128) throw new Error('Mật khẩu cần từ 8 đến 128 ký tự.');
  if (password !== confirmation) throw new Error('Hai mật khẩu chưa trùng khớp.');
  return { fullName: fullName.trim(), username, email: email.trim(), password };
}

export function safeNext(value, fallback = 'account.html') {
  const allowed = new Set([
    'account.html',
    'transactions.html',
    'history.html',
    'contact.html',
    'virtual-lab.html',
    'simulation.html',
  ]);
  return allowed.has(value) ? value : fallback;
}

export function authError(error) {
  const messages = {
    invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
    email_not_confirmed: 'Bạn cần xác nhận email trước khi đăng nhập.',
    user_already_exists: 'Email này đã được đăng ký. Hãy đăng nhập hoặc khôi phục mật khẩu.',
    email_exists: 'Email này đã được đăng ký.',
    // Supabase's built-in mail service only delivers to members of the project's organization.
    email_address_not_authorized: 'CoreLab chưa gửi được email tới địa chỉ này. Hãy thử lại sau.',
    email_address_invalid: 'Địa chỉ email không được dịch vụ chấp nhận. Hãy dùng email thật của bạn.',
    weak_password: 'Mật khẩu chưa đủ mạnh. Hãy dùng mật khẩu dài và khó đoán hơn.',
    same_password: 'Mật khẩu mới cần khác mật khẩu cũ.',
    over_email_send_rate_limit: 'CoreLab đã gửi hết lượt email cho lúc này. Hãy thử lại sau khoảng một giờ.',
    over_request_rate_limit: 'Có quá nhiều yêu cầu. Hãy thử lại sau.',
    signup_disabled: 'CoreLab đang tạm dừng nhận tài khoản mới.',
    otp_expired: 'Liên kết đã hết hạn. Hãy yêu cầu một liên kết mới.',
    validation_failed: 'Thông tin chưa hợp lệ. Hãy kiểm tra lại các trường.',
    23505: 'Tên tài khoản này đã có người dùng. Hãy chọn tên khác.',
    refresh_token_not_found: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    refresh_token_already_used: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  };
  if (messages[error?.code]) return messages[error.code];
  if (error?.message?.includes('Failed to fetch')) return 'Không thể kết nối. Kiểm tra mạng và thử lại.';
  if (error?.message?.startsWith('Error sending')) return 'CoreLab chưa gửi được email. Hãy thử lại sau.';
  // Supabase hides why the profile was refused. The form has already checked every other
  // profile rule, so a username that is taken is the expected cause.
  if (error?.message?.includes('duplicate key') || error?.message === 'Database error saving new user')
    return 'Tên tài khoản này có thể đã có người dùng. Hãy chọn tên khác rồi thử lại.';
  // Messages written in this project are Vietnamese. Anything else comes from a service in English.
  if (error && !error.code && !error.status && /[^\x00-\x7f]/.test(error.message)) return error.message;
  return 'Có lỗi xảy ra. Vui lòng thử lại.';
}

export function createAuthService(client, baseUrl) {
  const requireClient = () => {
    if (!client) throw new Error('Chưa kết nối dịch vụ xác thực. Vui lòng quay lại sau.');
    return client;
  };
  const url = (page) => new URL(page, baseUrl).href;
  const check = (result) => {
    if (result.error) throw result.error;
    return result.data;
  };
  return {
    async register(input) {
      const valid = validateRegistration(input);
      const data = check(
        await requireClient().auth.signUp({
          email: valid.email,
          password: valid.password,
          options: {
            emailRedirectTo: url('auth-callback.html'),
            data: { full_name: valid.fullName, username: valid.username },
          },
        }),
      );
      // For a confirmed address Supabase reports success with no identities, and sends no email.
      if (data.user?.identities?.length === 0)
        throw Object.assign(new Error('User already registered'), {
          code: 'user_already_exists',
        });
      return data;
    },
    async resendConfirmation(email) {
      return check(
        await requireClient().auth.resend({
          type: 'signup',
          email: email.trim(),
          options: { emailRedirectTo: url('auth-callback.html') },
        }),
      );
    },
    async login(email, password) {
      return check(
        await requireClient().auth.signInWithPassword({
          email: email.trim(),
          password,
        }),
      );
    },
    async logout() {
      check(await requireClient().auth.signOut());
    },
    async reset(email) {
      return check(
        await requireClient().auth.resetPasswordForEmail(email.trim(), {
          redirectTo: url('reset-password.html'),
        }),
      );
    },
    async updatePassword(password, confirmation) {
      if (password.length < 8 || password.length > 128) throw new Error('Mật khẩu cần từ 8 đến 128 ký tự.');
      if (password !== confirmation) throw new Error('Hai mật khẩu chưa trùng khớp.');
      return check(await requireClient().auth.updateUser({ password }));
    },
    async user() {
      if (!client) return null;
      const { data, error } = await client.auth.getUser();
      if (
        error &&
        !['AuthSessionMissingError'].includes(error.name) &&
        !['refresh_token_not_found', 'refresh_token_already_used', 'session_not_found'].includes(error.code)
      )
        throw error;
      if (error) return null;
      return data?.user || null;
    },
  };
}
