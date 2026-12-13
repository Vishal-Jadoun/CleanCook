import { memo } from 'react';
import { Link } from 'react-router-dom';
import './CategoryCard.css';

function CategoryCard({ category }) {
  if (!category) return null;

  return (
    <Link to={`/recipes?category=${encodeURIComponent(category.name)}`} className="category-card">
      <div className="category-card-img-wrap">
        <img src={category.image} alt={category.name} className="category-card-img" loading="lazy" />
      </div>
      <h4>{category.name}</h4>
      <p>{category.description}</p>
    </Link>
  );
}

export default memo(CategoryCard);
