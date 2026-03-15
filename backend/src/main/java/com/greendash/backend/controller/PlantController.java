package com.greendash.backend.controller;

import com.greendash.backend.dto.PlantDTO;
import com.greendash.backend.dto.PlantResponse;
import com.greendash.backend.model.Plant;
import com.greendash.backend.service.PlantService;
import com.greendash.backend.repository.PlantRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class PlantController {

    @Autowired
    private PlantService plantService;

    @Autowired
    private PlantRepository plantRepository;

    @Autowired
    private ModelMapper modelMapper;

    // --- 1. Get Single Plant (FIXED) ---
    // Changed to use plantService, which contains the custom mapping fix we added
    @GetMapping("/public/plants/{plantId}")
    public ResponseEntity<PlantDTO> getPlantById(@PathVariable Long plantId) {
        // This calls the service method where we manually set categoryId
        PlantDTO plantDTO = plantService.getPlantById(plantId);
        return new ResponseEntity<>(plantDTO, HttpStatus.OK);
    }

    // 2. Update Plant
    @PutMapping("/admin/plants/{plantId}")
    public ResponseEntity<PlantDTO> updatePlant(
            @PathVariable Long plantId,
            @RequestParam("plantName") String plantName,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("specialPrice") Double specialPrice,
            @RequestParam("quantity") Integer quantity,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam(value = "image", required = false) MultipartFile image) throws IOException {

        PlantDTO plantDTO = new PlantDTO();
        plantDTO.setPlantName(plantName);
        plantDTO.setDescription(description);
        plantDTO.setPrice(price);
        plantDTO.setSpecialPrice(specialPrice);
        plantDTO.setQuantity(quantity);
        plantDTO.setCategoryId(categoryId);

        PlantDTO updatedPlant = plantService.updatePlant(plantId, plantDTO, image);
        return new ResponseEntity<>(updatedPlant, HttpStatus.OK);
    }

    // Add Plant
    @PostMapping("/admin/plants")
    public ResponseEntity<PlantDTO> addPlant(
            @RequestParam("plantName") String plantName,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("specialPrice") Double specialPrice,
            @RequestParam("quantity") Integer quantity,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam("image") MultipartFile image) throws IOException {

        PlantDTO plantDTO = new PlantDTO();
        plantDTO.setPlantName(plantName);
        plantDTO.setDescription(description);
        plantDTO.setPrice(price);
        plantDTO.setSpecialPrice(specialPrice);
        plantDTO.setQuantity(quantity);
        plantDTO.setCategoryId(categoryId);

        PlantDTO savedPlant = plantService.addPlant(plantDTO, image);
        return new ResponseEntity<>(savedPlant, HttpStatus.CREATED);
    }

    // Get All Plants
    @GetMapping("/public/plants")
    public ResponseEntity<PlantResponse> getAllPlants(
            @RequestParam(name = "pageNumber", defaultValue = "0") Integer pageNumber,
            @RequestParam(name = "pageSize", defaultValue = "50") Integer pageSize,
            @RequestParam(name = "sortBy", defaultValue = "plantId") String sortBy,
            @RequestParam(name = "sortOrder", defaultValue = "asc") String sortOrder) {

        PlantResponse response = plantService.getAllPlants(pageNumber, pageSize, sortBy, sortOrder);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // --- SEARCH ENDPOINTS (FIXED) ---
    @GetMapping("/public/plants/search")
    public ResponseEntity<List<PlantDTO>> searchPlants(@RequestParam String keyword) {
        List<Plant> plants = plantRepository.findByPlantNameContainingIgnoreCase(keyword);
        List<PlantDTO> dtos = plants.stream()
                .map(this::mapToDTO) // Use local helper
                .collect(Collectors.toList());
        return new ResponseEntity<>(dtos, HttpStatus.OK);
    }

    @GetMapping("/public/plants/category/{categoryId}")
    public ResponseEntity<List<PlantDTO>> getPlantsByCategory(@PathVariable Long categoryId) {
        List<Plant> plants = plantRepository.findByCategory_CategoryId(categoryId);
        List<PlantDTO> dtos = plants.stream()
                .map(this::mapToDTO) // Use local helper
                .collect(Collectors.toList());
        return new ResponseEntity<>(dtos, HttpStatus.OK);
    }

    // --- HELPER METHOD TO ENSURE CATEGORY ID IS SENT ---
    private PlantDTO mapToDTO(Plant plant) {
        PlantDTO dto = modelMapper.map(plant, PlantDTO.class);
        if (plant.getCategory() != null) {
            dto.setCategoryId(plant.getCategory().getCategoryId());
            dto.setCategoryName(plant.getCategory().getCategoryName());
        }
        return dto;
    }

    @GetMapping(value = "/public/plants/image/{fileName}", produces = {MediaType.IMAGE_JPEG_VALUE, MediaType.IMAGE_PNG_VALUE})
    public ResponseEntity<InputStreamResource> getImage(@PathVariable String fileName) throws IOException {
        String path = "images/" + fileName;
        File file = new File(path);
        if (!file.exists()) throw new RuntimeException("Image not found");

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(new InputStreamResource(new FileInputStream(file)));
    }
}