'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'pushToken', {
      type: Sequelize.STRING,
      allowNull: true,
      after: 'balance' // Optional: specifies where to add the column
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'pushToken');
  }
};
