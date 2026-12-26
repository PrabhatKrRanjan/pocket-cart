import { Provider } from 'react-redux';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeStore } from '@/app/store';
import { PriceTag } from './PriceTag';
import { RatingStars } from './RatingStars';
import { formatMoney } from '@/utils/format';

describe('frontend currency formatting and UI primitives', () => {
  it('formats prices in Indian Rupees (INR) using live 92.87 rate and Indian grouping', () => {
    expect(formatMoney(10000, 'INR')).toBe('₹9,287');
    expect(formatMoney(125000, 'INR')).toBe('₹1,16,088');
    expect(formatMoney(8900, 'USD')).toBe('$89');
    expect(formatMoney(8950, 'USD')).toBe('$89.50');
  });

  it('renders PriceTag in default INR currency with discount and MRP', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <PriceTag priceCents={10000} mrpCents={12500} discountPercent={20} />
      </Provider>,
    );
    expect(screen.getByText('₹9,287')).toBeInTheDocument();
    expect(screen.getByText('₹11,609')).toBeInTheDocument();
    expect(screen.getByText('20% off')).toBeInTheDocument();
  });

  it('renders RatingStars with review count', () => {
    render(<RatingStars rating={4.8} count={42} />);
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('(42)')).toBeInTheDocument();
  });
});
