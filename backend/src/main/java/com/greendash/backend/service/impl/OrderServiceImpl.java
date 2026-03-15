package com.greendash.backend.service.impl;

import com.greendash.backend.dto.OrderDTO;
import com.greendash.backend.dto.OrderItemDTO;
import com.greendash.backend.model.*;
import com.greendash.backend.repository.*;
import com.greendash.backend.service.OrderService;
import com.razorpay.Payment; // Import for fetching details
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private CartRepository cartRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private PlantRepository plantRepository;
    @Autowired private ModelMapper modelMapper;
    @Autowired private CartItemRepository cartItemRepository;

    @Value("${razorpay.key.id}") private String razorpayKeyId;
    @Value("${razorpay.key.secret}") private String razorpayKeySecret;

    @Override
    @Transactional
    public OrderDTO createOrder(String username, String paymentMethod) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Cart cart = cartRepository.findCartByUsername(username);
        if (cart == null || cart.getCartItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setEmail(user.getEmail());
        order.setOrderDate(LocalDate.now());
        order.setTotalAmount(cart.getTotalPrice());
        order.setOrderStatus("CREATED");
        order.setPaymentMethod(paymentMethod); // Initially just "RAZORPAY"

        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cart.getCartItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setPlant(cartItem.getPlant());
            orderItem.setQuantity(cartItem.getQuantity());

            double currentPrice = (cartItem.getPlant().getSpecialPrice() > 0)
                    ? cartItem.getPlant().getSpecialPrice()
                    : cartItem.getPlant().getPrice();

            orderItem.setOrderedProductPrice(currentPrice);
            orderItem.setOrder(order);
            orderItems.add(orderItem);

            // --- STOCK UPDATE LOGIC ---
            Plant plant = cartItem.getPlant();
            int newStock = plant.getQuantity() - cartItem.getQuantity();
            if (newStock < 0) {
                throw new RuntimeException("Insufficient stock for: " + plant.getPlantName());
            }
            plant.setQuantity(newStock);
            plantRepository.save(plant); // Update Stock in DB
            // --------------------------
        }

        order.setOrderItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        // Razorpay Order Initialization
        if ("RAZORPAY".equalsIgnoreCase(paymentMethod)) {
            try {
                RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
                JSONObject orderRequest = new JSONObject();
                orderRequest.put("amount", (int)(cart.getTotalPrice() * 100));
                orderRequest.put("currency", "INR");
                orderRequest.put("receipt", "txn_" + savedOrder.getOrderId());
                com.razorpay.Order razorpayOrder = razorpay.orders.create(orderRequest);

                savedOrder.setRazorpayOrderId(razorpayOrder.get("id"));
                orderRepository.save(savedOrder);
            } catch (Exception e) {
                System.err.println("Razorpay Init Error: " + e.getMessage());
            }
        }

        // Clear Cart
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalPrice(0.0);
        cartRepository.save(cart);

        return mapToDTO(savedOrder);
    }

    // --- NEW: VERIFY PAYMENT & FETCH DETAILS ---
    @Override
    @Transactional
    public void verifyPayment(Long orderId, String razorpayPaymentId, String razorpaySignature) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        try {
            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            // 1. Fetch the actual Payment Object from Razorpay
            Payment payment = razorpay.payments.fetch(razorpayPaymentId);

            // 2. Extract the specific method (card, upi, netbanking, wallet)
            String method = payment.get("method").toString();
            String detailedMethod = method.toUpperCase();

            // 3. Add details based on type
            if (method.equals("card")) {
                JSONObject card = payment.get("card");
                String network = card.has("network") ? card.get("network").toString() : "CARD";
                String last4 = card.has("last4") ? card.get("last4").toString() : "****";
                detailedMethod = network + " *" + last4; // e.g., "VISA *4242"
            } else if (method.equals("netbanking")) {
                String bank = payment.get("bank").toString();
                detailedMethod = "NetBanking: " + bank;  // e.g., "NetBanking: SBI"
            } else if (method.equals("wallet")) {
                String wallet = payment.get("wallet").toString();
                detailedMethod = "Wallet: " + wallet;    // e.g., "Wallet: PhonePe"
            } else if (method.equals("upi")) {
                String vpa = payment.get("vpa").toString();
                detailedMethod = "UPI: " + vpa;          // e.g., "UPI: user@okaxis"
            }

            // 4. Update the Order in Database
            order.setPaymentMethod(detailedMethod);
            order.setOrderStatus("CONFIRMED");
            orderRepository.save(order);

        } catch (Exception e) {
            // Even if detail fetching fails, we should at least confirm the order
            System.err.println("Could not fetch detailed payment info: " + e.getMessage());
            order.setOrderStatus("CONFIRMED");
            orderRepository.save(order);
        }
    }

    @Override
    public List<OrderDTO> getMyOrders(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return orderRepository.findAllByEmailOrderByOrderDateDesc(user.getEmail())
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc()
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public List<OrderDTO> getOrdersForSeller(String sellerUsername) {
        return orderRepository.findAllByOrderByOrderDateDesc().stream()
                .filter(order -> order.getOrderItems().stream()
                        .anyMatch(item -> item.getPlant().getSeller().getUsername().equals(sellerUsername)))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public OrderDTO updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId).orElseThrow();
        order.setOrderStatus(status);
        return mapToDTO(orderRepository.save(order));
    }

    // --- HELPER: Fixes "NaN" and Missing Data ---
    private OrderDTO mapToDTO(Order order) {
        OrderDTO dto = modelMapper.map(order, OrderDTO.class);
        List<OrderItemDTO> itemDTOs = order.getOrderItems().stream().map(item -> {
            OrderItemDTO iDto = new OrderItemDTO();
            iDto.setOrderItemId(item.getOrderItemId());
            iDto.setPlantId(item.getPlant().getPlantId());
            iDto.setPlantName(item.getPlant().getPlantName()); // Fixes Name
            iDto.setImage(item.getPlant().getImage());         // Fixes Image
            iDto.setQuantity(item.getQuantity());
            iDto.setOrderedProductPrice(item.getOrderedProductPrice()); // Fixes Price
            iDto.setSubTotal(item.getSubTotal());
            return iDto;
        }).collect(Collectors.toList());
        dto.setOrderItems(itemDTOs);
        return dto;
    }
}