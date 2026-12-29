import { Navigate, useParams } from 'react-router-dom';
import { STOCKS_DATA } from '../data/stocks';
import type { StockTicker } from '../types/stock';
import { StockExhibitionView } from '../components/stock/StockExhibitionView';

export function StockDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const normalizedTicker = (ticker?.toUpperCase() ?? '') as StockTicker;
  const stock = STOCKS_DATA[normalizedTicker];

  if (!stock) {
    return <Navigate to="/" replace />;
  }

  return <StockExhibitionView stock={stock} embedded={false} />;
}
