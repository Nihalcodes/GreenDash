package com.greendash.backend.service.impl;

import com.greendash.backend.dto.CartDTO;
import com.greendash.backend.dto.CartItemDTO;
import com.greendash.backend.dto.PlantDTO;
import com.greendash.backend.model.Cart;
import com.greendash.backend.model.CartItem;
import com.greendash.backend.model.Plant;
import com.greendash.backend.repository.CartItemRepository;
import com.greendash.backend.repository.CartRepository;
import com.greendash.backend.repository.PlantRepository;
import com.greendash.backend.repository.UserRepository;
import com.greendash.backend.service.CartService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepository cartRepo;

    @Autowired
    private CartItemRepository cartItemRepo;

    @Autowired
    private PlantRepository plantRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    @Transactional
    public CartDTO addProductToCart(Long plantId, Integer quantity) {
        // 1. Get User
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        // 2. Get or Create Cart
        Cart cart = cartRepo.findCartByUsername(email);
        if (cart == null) {
            cart = new Cart();
            cart.setUser(userRepo.findByUsername(email).orElseThrow(() -> new RuntimeException("User not found")));
            cart = cartRepo.save(cart);
        }

        // 3. Get Plant & Check Stock
        Plant plant = plantRepo.findById(plantId)
                .orElseThrow(() -> new RuntimeException("Plant not found"));

        if (plant.getQuantity() < quantity) {
            throw new RuntimeException("Not enough stock available!");
        }

        // 4. Check if Item exists in Cart
        CartItem cartItem = cartItemRepo.findCartItemByPlantIdAndCartId(cart.getCartId(), plantId);

        if (cartItem != null) {
            // Update existing
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
        } else {
            // Create new
            cartItem = new CartItem();
            cartItem.setPlant(plant);
            cartItem.setCart(cart);
            cartItem.setQuantity(quantity);
            cartItem.setDiscount(plant.getPrice() - plant.getSpecialPrice());
            cartItem.setPlantPrice(plant.getSpecialPrice()); // Use the discounted price
        }

        cartItemRepo.save(cartItem);

        // 5. Update Cart Total and Return
        return getCart();
    }

    @Override
    public CartDTO getCart() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Cart cart = cartRepo.findCartByUsername(email);

        // --- CRITICAL FIX: Handle Empty Database ---
        // If the user has no cart (e.g. database was cleared), return an empty DTO.
        // This prevents the "500 Internal Server Error" crash.
        if (cart == null) {
            CartDTO emptyCart = new CartDTO();
            emptyCart.setTotalPrice(0.0);
            emptyCart.setProducts(new ArrayList<>());
            return emptyCart;
        }
        // -------------------------------------------

        // Recalculate Total Price dynamically
        List<CartItem> items = cart.getCartItems();
        double total = 0;
        for (CartItem item : items) {
            total += (item.getPlantPrice() * item.getQuantity());
        }
        cart.setTotalPrice(total);
        cartRepo.save(cart);

        // Map to DTO
        CartDTO cartDTO = modelMapper.map(cart, CartDTO.class);

        // Manually map items to avoid lazy loading issues
        List<CartItemDTO> itemDTOs = items.stream().map(item -> {
            CartItemDTO dto = modelMapper.map(item, CartItemDTO.class);
            dto.setSubTotal(item.getPlantPrice() * item.getQuantity());
            dto.setPlant(modelMapper.map(item.getPlant(), PlantDTO.class));
            return dto;
        }).collect(Collectors.toList());

        cartDTO.setProducts(itemDTOs);
        return cartDTO;
    }

    @Override
    @Transactional
    public String deleteProductFromCart(Long plantId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Cart cart = cartRepo.findCartByUsername(email);

        if (cart == null) {
            return "Cart is empty";
        }

        CartItem item = cartItemRepo.findCartItemByPlantIdAndCartId(cart.getCartId(), plantId);
        if (item == null) {
            throw new RuntimeException("Item not found in cart");
        }

        cartItemRepo.deleteCartItemByPlantIdAndCartId(cart.getCartId(), plantId);
        return "Item removed";
    }
}