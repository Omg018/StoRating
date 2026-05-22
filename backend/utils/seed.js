const { sequelize, User, Rating } = require('../models');

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced. Seeding tables...');

    const admin = await User.create({
      name: 'System Administrator Account',
      email: 'admin@roxiler.com',
      password: 'AdminPass123!',
      address: 'Roxiler Systems HQ, Tech Park Area, Sector 5, Bangalore',
      role: 'admin',
    });

    const store1 = await User.create({
      name: 'Roxiler Systems Store Limited',
      email: 'store1@roxiler.com',
      password: 'StorePass123!',
      address: 'Industrial Area Block A, Suite 210, Bangalore',
      role: 'store_owner',
    });

    const store2 = await User.create({
      name: 'Supermarket Deluxe International',
      email: 'store2@roxiler.com',
      password: 'StorePass123!',
      address: 'Market Road Crossing, Building 45, New Delhi',
      role: 'store_owner',
    });

    const store3 = await User.create({
      name: 'Electronics Hub Retail Outlet',
      email: 'store3@roxiler.com',
      password: 'StorePass123!',
      address: 'Tech Boulevard High Street, Sector 62, Noida',
      role: 'store_owner',
    });

    const user1 = await User.create({
      name: 'Test Normal User Account Registered',
      email: 'user1@roxiler.com',
      password: 'UserPass123!',
      address: 'Gaur City Avenue, Tower E Apt 405, Noida',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Jane Stephanie Watson Peterson',
      email: 'user2@roxiler.com',
      password: 'UserPass123!',
      address: 'Palm Beach Drive, Villa No 12, Mumbai',
      role: 'user',
    });

    const user3 = await User.create({
      name: 'Michael Jonathan Richardson',
      email: 'user3@roxiler.com',
      password: 'UserPass123!',
      address: 'Koramangala 4th Block, 80 Feet Road, Bangalore',
      role: 'user',
    });

    await Rating.create({ userId: user1.id, storeId: store1.id, rating: 5 });
    await Rating.create({ userId: user1.id, storeId: store2.id, rating: 4 });

    await Rating.create({ userId: user2.id, storeId: store1.id, rating: 4 });
    await Rating.create({ userId: user2.id, storeId: store3.id, rating: 3 });

    await Rating.create({ userId: user3.id, storeId: store2.id, rating: 5 });
    await Rating.create({ userId: user3.id, storeId: store3.id, rating: 4 });

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();
