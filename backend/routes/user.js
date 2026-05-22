const express = require('express');
const { Op } = require('sequelize');
const { User, Rating, sequelize } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/stores', async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const whereClause = {
      role: 'store_owner',
    };

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
      ];
    }

    const stores = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'address'],
    });

    const storeIds = stores.map(s => s.id);

    const ratings = await Rating.findAll({
      where: {
        storeId: { [Op.in]: storeIds },
      },
    });

    const storeStats = {};
    storeIds.forEach(id => {
      storeStats[id] = {
        totalScore: 0,
        count: 0,
        userRating: null,
      };
    });

    ratings.forEach(r => {
      if (storeStats[r.storeId]) {
        storeStats[r.storeId].totalScore += r.rating;
        storeStats[r.storeId].count += 1;
        if (r.userId === req.user.id) {
          storeStats[r.storeId].userRating = r.rating;
        }
      }
    });

    let storesList = stores.map(store => {
      const stats = storeStats[store.id] || { totalScore: 0, count: 0, userRating: null };
      const avgRating = stats.count > 0 ? parseFloat((stats.totalScore / stats.count).toFixed(2)) : 0;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: avgRating,
        ratingCount: stats.count,
        userRating: stats.userRating,
      };
    });

    storesList.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder.toUpperCase() === 'ASC' ? -1 : 1;
      if (valA > valB) return sortOrder.toUpperCase() === 'ASC' ? 1 : -1;
      return 0;
    });

    return res.status(200).json({
      success: true,
      stores: storesList,
    });
  } catch (error) {
    console.error('Fetch User Stores Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching store registries.',
    });
  }
});

router.post('/ratings', async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Store ID and rating value are required.',
      });
    }

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5.',
      });
    }

    const store = await User.findOne({
      where: { id: storeId, role: 'store_owner' },
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found.',
      });
    }

    const existingRating = await Rating.findOne({
      where: { userId: req.user.id, storeId },
    });

    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this store. Please update your existing rating instead.',
      });
    }

    const newRating = await Rating.create({
      userId: req.user.id,
      storeId,
      rating: ratingVal,
    });

    return res.status(201).json({
      success: true,
      message: 'Rating submitted successfully.',
      rating: newRating,
    });
  } catch (error) {
    console.error('Submit Rating Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred submitting rating.',
    });
  }
});

router.put('/ratings/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5.',
      });
    }

    const existingRating = await Rating.findOne({
      where: { userId: req.user.id, storeId },
    });

    if (!existingRating) {
      return res.status(404).json({
        success: false,
        message: 'No previous rating found to modify.',
      });
    }

    existingRating.rating = ratingVal;
    await existingRating.save();

    return res.status(200).json({
      success: true,
      message: 'Rating modified successfully.',
      rating: existingRating,
    });
  } catch (error) {
    console.error('Modify Rating Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred modifying rating.',
    });
  }
});

module.exports = router;
