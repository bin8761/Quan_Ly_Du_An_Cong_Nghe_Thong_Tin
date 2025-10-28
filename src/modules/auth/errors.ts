export class EmailAlreadyExistsError extends Error {
  constructor() {
    super("Email này đã được sử dụng");
    this.name = "EmailAlreadyExistsError";
  }
}

export class VerificationRequiredError extends Error {
  constructor() {
    super("Email verification required");
    this.name = "VerificationRequiredError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor(message: string = "Email hoặc mật khẩu không đúng") {
    super(message);
    this.name = "InvalidCredentialsError";
  }
}

export class AccountLockedError extends Error {
  constructor(public readonly lockedUntil: Date) {
    super("Tài khoản đã bị khóa do nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau.");
    this.name = "AccountLockedError";
  }
}

export class RefreshTokenInvalidError extends Error {
  constructor() {
    super("Invalid refresh token");
    this.name = "RefreshTokenInvalidError";
  }
}

export class RefreshTokenExpiredError extends Error {
  constructor() {
    super("Refresh token expired");
    this.name = "RefreshTokenExpiredError";
  }
}

export class ResetTokenInvalidError extends Error {
  constructor() {
    super("Invalid or unknown reset token");
    this.name = "ResetTokenInvalidError";
  }
}

export class ResetTokenExpiredError extends Error {
  constructor() {
    super("Reset token has expired");
    this.name = "ResetTokenExpiredError";
  }
}

export class ResetTokenConsumedError extends Error {
  constructor() {
    super("Reset token has already been used");
    this.name = "ResetTokenConsumedError";
  }
}

export class CurrentPasswordMismatchError extends Error {
  constructor() {
    super("Current password is incorrect");
    this.name = "CurrentPasswordMismatchError";
  }
}
