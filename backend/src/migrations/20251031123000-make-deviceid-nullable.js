'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('users', 'deviceId', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // WARNING: This will fail if any rows currently have NULL deviceId
    await queryInterface.changeColumn('users', 'deviceId', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  },
};


