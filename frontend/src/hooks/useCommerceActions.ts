import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ROUTES } from '@/config/routes';
import { useAddToCartMutation } from '@/features/cart/cartApi';
import { notify } from '@/features/notifications/notificationsSlice';
import { useToggleWishlistMutation } from '@/features/wishlist/wishlistApi';

export function useCommerceActions() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const [toggleWishlistMutation, { isLoading: isTogglingWishlist }] = useToggleWishlistMutation();
  const [addToCartMutation, { isLoading: isAddingToCart }] = useAddToCartMutation();

  const ensureAuth = (message = 'Sign in to continue with your wishlist, cart, or checkout.'): boolean => {
    if (!token) {
      dispatch(notify('info', message));
      navigate(ROUTES.login);
      return false;
    }
    return true;
  };

  const toggleWishlist = async (productId: string, sellerId?: string) => {
    if (!ensureAuth()) return;
    await toggleWishlistMutation({ productId, sellerId });
  };

  const addToCart = async (productId: string, sellerId: string, quantity = 1) => {
    if (!ensureAuth()) return;
    await addToCartMutation({ productId, sellerId, quantity });
  };

  const buyNow = (productId: string, sellerId: string, quantity = 1) => {
    if (!ensureAuth()) return;
    const params = new URLSearchParams({
      mode: 'buyNow',
      productId,
      sellerId,
      quantity: String(quantity),
    });
    navigate(`${ROUTES.checkout}?${params.toString()}`);
  };

  return {
    token,
    ensureAuth,
    toggleWishlist,
    addToCart,
    buyNow,
    isTogglingWishlist,
    isAddingToCart,
  };
}
