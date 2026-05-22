import React, { useState } from 'react';

const RatingStars = ({
  rating = 0,
  onRatingChange = null,
  interactive = false,
  size = 'md',
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleMouseEnter = (index) => {
    if (interactive) {
      setHoverRating(index);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(0);
    }
  };

  const handleClick = (index) => {
    if (interactive && onRatingChange) {
      onRatingChange(index);
    }
  };

  const renderStar = (index) => {
    const isFilled = hoverRating > 0 ? index <= hoverRating : index <= rating;
    
    let sizeStyle = { fontSize: '1.25rem' };
    if (size === 'lg') sizeStyle = { fontSize: '2.5rem' };
    if (size === 'sm') sizeStyle = { fontSize: '0.95rem' };

    return (
      <span
        key={index}
        className={`star ${isFilled ? 'active' : ''} ${interactive ? 'interactive' : ''}`}
        style={sizeStyle}
        onMouseEnter={() => handleMouseEnter(index)}
        onMouseLeave={handleMouseLeave}
        onClick={() => handleClick(index)}
      >
        ★
      </span>
    );
  };

  return (
    <div className="rating-stars-container">
      {[1, 2, 3, 4, 5].map((index) => renderStar(index))}
    </div>
  );
};

export default RatingStars;
