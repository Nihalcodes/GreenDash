package com.greendash.backend.service;

import com.greendash.backend.dto.PlantDTO;
import com.greendash.backend.dto.PlantResponse; // We will create this next
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

public interface PlantService {
    PlantDTO addPlant(PlantDTO plantDTO, MultipartFile file) throws IOException;
    PlantResponse getAllPlants(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);

    // --- ADD THIS METHOD FOR EDIT PAGE ---
    // Your EditPlant.jsx calls this API, so we need to ensure it returns the Category ID
    PlantDTO getPlantById(Long plantId);

    PlantDTO updatePlant(Long plantId, PlantDTO plantDTO, MultipartFile file) throws IOException;
    String deletePlant(Long plantId);
}