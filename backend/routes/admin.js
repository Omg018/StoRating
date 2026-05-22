const express = require('express');
const { Op } = require('sequelize');
const { User, Rating, sequelize } = require('../models');
const { protect, restrictTo } = require('../middleware/auth');
const { validateAdminUserAdd } = require('../middleware/validation');

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.count({
      where: {
        role: {
          [Op.in]: ['admin', 'user'],
        },
      },
    });

    const totalStores = await User.count({
      where: {
        role: 'store_owner',
      },
    });

    const totalRatings = await Rating.count();

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStores,
        totalRatings,
      },
    });
  } catch (error) {
    console.error('Admin Dashboard Stats Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching dashboard statistics.',
    });
  }
});

router.post('/users', validateAdminUserAdd, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        errors: { email: 'Email address is already in use.' },
      });
    }

    const newUser = await User.create({
      name,
      email,
      password,
      address,
      role,
    });

    return res.status(201).json({
      success: true,
      message: `${role.replace('_', ' ')} created successfully.`,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        address: newUser.address,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Admin User Creation Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred creating user.',
    });
  }
});

router.get('/stores', async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const whereClause = {
      role: 'store_owner',
    };

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
      ];
    }

    const stores = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
    });

    const storeIds = stores.map(s => s.id);
    
    const ratingStats = await Rating.findAll({
      where: { storeId: { [Op.in]: storeIds } },
      attributes: [
        'storeId',
        [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'ratingCount'],
      ],
      group: ['storeId'],
    });

    const ratingsMap = {};
    ratingStats.forEach(stat => {
      ratingsMap[stat.storeId] = {
        avgRating: parseFloat(stat.get('avgRating')).toFixed(2),
        ratingCount: parseInt(stat.get('ratingCount'), 10),
      };
    });

    let storesWithRatings = stores.map(store => {
      const stats = ratingsMap[store.id] || { avgRating: '0.00', ratingCount: 0 };
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        role: store.role,
        createdAt: store.createdAt,
        averageRating: parseFloat(stats.avgRating),
        ratingCount: stats.ratingCount,
      };
    });

    storesWithRatings.sort((a, b) => {
      let fieldA = a[sortBy];
      let fieldB = b[sortBy];

      if (typeof fieldA === 'string') {
        fieldA = fieldA.toLowerCase();
        fieldB = fieldB.toLowerCase();
      }

      if (fieldA < fieldB) return sortOrder.toUpperCase() === 'ASC' ? -1 : 1;
      if (fieldA > fieldB) return sortOrder.toUpperCase() === 'ASC' ? 1 : -1;
      return 0;
    });

    return res.status(200).json({
      success: true,
      stores: storesWithRatings,
    });
  } catch (error) {
    console.error('Admin Fetch Stores Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching stores.',
    });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const whereClause = {
      role: {
        [Op.in]: ['admin', 'user'],
      },
    };

    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };
    if (role) whereClause.role = role;

    const users = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      order: [[sortBy, sortOrder]],
    });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Admin Fetch Users Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching users.',
    });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    let userDetails = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
    };

    if (user.role === 'store_owner') {
      const ratings = await Rating.findAll({
        where: { storeId: user.id },
        include: [
          {
            model: User,
            as: 'reviewer',
            attributes: ['id', 'name', 'email'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      const totalRatingScore = ratings.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = ratings.length > 0 ? (totalRatingScore / ratings.length).toFixed(2) : '0.00';

      userDetails.averageRating = parseFloat(avgRating);
      userDetails.ratingCount = ratings.length;
      userDetails.ratings = ratings.map(r => ({
        id: r.id,
        rating: r.rating,
        createdAt: r.createdAt,
        reviewer: r.reviewer ? {
          id: r.reviewer.id,
          name: r.reviewer.name,
          email: r.reviewer.email,
        } : null,
      }));
    }

    return res.status(200).json({
      success: true,
      user: userDetails,
    });
  } catch (error) {
    console.error('Admin Fetch User Details Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching user details.',
    });
  }
});

module.exports = router;
