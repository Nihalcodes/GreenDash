package com.greendash.backend.controller;

import com.greendash.backend.dto.ReviewDTO;
import com.greendash.backend.model.Plant;
import com.greendash.backend.model.Review;
import com.greendash.backend.model.User;
import com.greendash.backend.repository.PlantRepository;
import com.greendash.backend.repository.ReviewRepository;
import com.greendash.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired private ReviewRepository reviewRepository;
    @Autowired private PlantRepository plantRepository;
    @Autowired private UserRepository userRepository;

    @GetMapping("/plant/{plantId}")
    public ResponseEntity<List<ReviewDTO>> getPlantReviews(@PathVariable Long plantId) {
        List<ReviewDTO> reviews = reviewRepository.findByPlant_PlantIdOrderByCreatedAtDesc(plantId)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(reviews);
    }

    @PostMapping("/add/{plantId}")
    public ResponseEntity<ReviewDTO> addReview(@PathVariable Long plantId, @RequestBody ReviewDTO reviewRequest, Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Plant plant = plantRepository.findById(plantId)
                .orElseThrow(() -> new RuntimeException("Plant not found"));

        Review review = new Review();
        review.setRating(reviewRequest.getRating());
        review.setComment(reviewRequest.getComment());
        review.setPlant(plant);
        review.setUser(user);

        Review savedReview = reviewRepository.save(review);
        return ResponseEntity.ok(mapToDTO(savedReview));
    }

    private ReviewDTO mapToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setReviewId(review.getReviewId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setUsername(review.getUser().getUsername());
        dto.setCreatedAt(review.getCreatedAt());
        return dto;
    }
}