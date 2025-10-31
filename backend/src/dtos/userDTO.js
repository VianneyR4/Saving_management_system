/**
 * User DTO - Controls what user data is exposed to the client
 * Omits sensitive fields like passwordHash
 */
class UserDTO {
  constructor(user) {
    this.id = user.id;
    this.name = user.name;
    this.email = user.email;
    this.deviceId = user.deviceId;
    this.deviceVerified = user.deviceVerified;
    this.role = user.role;
    this.createdAt = user.createdAt;
  }
}

/**
 * User with balance DTO - Includes balance information
 */
class UserWithBalanceDTO extends UserDTO {
  constructor(user) {
    super(user);
    this.balance = parseFloat(user.balance || 0);
  }
}

/**
 * Admin User DTO - For admin panel, includes device info
 */
class AdminUserDTO extends UserDTO {
  constructor(user) {
    super(user);
    this.deviceId = user.deviceId;
  }
}

module.exports = {
  UserDTO,
  UserWithBalanceDTO,
  AdminUserDTO,
};
