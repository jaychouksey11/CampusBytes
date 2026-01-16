package com.bitsproject.foodiesapi.service;

import com.bitsproject.foodiesapi.io.CartRequest;
import com.bitsproject.foodiesapi.io.CartResponse;

public interface CartService {

    CartResponse addToCart(CartRequest request);

    CartResponse getcart();

    void clearCart();

    CartResponse removeFromCart(CartRequest cartRequest);
}
