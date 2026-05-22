const express = require('express');
const { Rating, User } = require('../models');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(restrictTo('store_owner'));

router.get('/dashboard', async (req, res) => {
  try {
    const storeId = req.user.id;

    const ratings = await Rating.findAll({
      where: { storeId },
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'name', 'email', 'address'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const totalScore = ratings.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = ratings.length > 0 ? parseFloat((totalScore / ratings.length).toFixed(2)) : 0;

    const ratingsList = ratings.map(r => ({
      id: r.id,
      rating: r.rating,
      createdAt: r.createdAt,
      user: r.reviewer ? {
        id: r.reviewer.id,
        name: r.reviewer.name,
        email: r.reviewer.email,
        address: r.reviewer.address,
      } : null,
    }));

    return res.status(200).json({
      success: true,
      dashboard: {
        averageRating: avgRating,
        ratingCount: ratings.length,
        ratings: ratingsList,
      },
    });
  } catch (error) {
    console.error('Store Dashboard Stats Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred fetching store metrics.',
    });
  }
});

module.exports = router;
