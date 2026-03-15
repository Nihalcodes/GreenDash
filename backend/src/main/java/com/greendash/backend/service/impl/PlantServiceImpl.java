package com.greendash.backend.service.impl;

import com.greendash.backend.dto.PlantDTO;
import com.greendash.backend.dto.PlantResponse;
import com.greendash.backend.model.Category;
import com.greendash.backend.model.Plant;
import com.greendash.backend.model.User;
import com.greendash.backend.repository.CategoryRepository;
import com.greendash.backend.repository.PlantRepository;
import com.greendash.backend.repository.UserRepository;
import com.greendash.backend.service.FileService;
import com.greendash.backend.service.PlantService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlantServiceImpl implements PlantService {

    @Autowired private PlantRepository plantRepo;
    @Autowired private CategoryRepository categoryRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private FileService fileService;
    @Autowired private ModelMapper modelMapper;

    @Value("${project.image.path}")
    private String path;

    @Override
    public PlantDTO addPlant(PlantDTO plantDTO, MultipartFile file) throws IOException {
        String fileName = fileService.uploadImage(path, file);

        String username = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUsername();
        User seller = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Category category = categoryRepo.findById(plantDTO.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Plant plant = modelMapper.map(plantDTO, Plant.class);
        plant.setImage(fileName);
        plant.setCategory(category);
        plant.setSeller(seller);
        plant.setSpecialPrice(plantDTO.getSpecialPrice() > 0 ? plantDTO.getSpecialPrice() : plant.getPrice());

        Plant savedPlant = plantRepo.save(plant);

        // FIX: Manually Map Back for Return
        return mapToDTO(savedPlant);
    }

    @Override
    public PlantResponse getAllPlants(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder) {
        Sort sortByAndOrder = sortOrder.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageDetails = PageRequest.of(pageNumber, pageSize, sortByAndOrder);
        Page<Plant> pagePlants = plantRepo.findAll(pageDetails);

        List<PlantDTO> plants = pagePlants.getContent().stream()
                .map(this::mapToDTO) // Use the helper method below
                .collect(Collectors.toList());

        PlantResponse plantResponse = new PlantResponse();
        plantResponse.setContent(plants);
        plantResponse.setPageNumber(pagePlants.getNumber());
        plantResponse.setPageSize(pagePlants.getSize());
        plantResponse.setTotalElements(pagePlants.getTotalElements());
        plantResponse.setTotalPages(pagePlants.getTotalPages());
        plantResponse.setLastPage(pagePlants.isLast());

        return plantResponse;
    }

    // --- ADD THIS METHOD FOR EDIT PAGE ---
    // Your EditPlant.jsx calls this API, so we need to ensure it returns the Category ID
    @Override
    public PlantDTO getPlantById(Long plantId) {
        Plant plant = plantRepo.findById(plantId)
                .orElseThrow(() -> new RuntimeException("Plant not found"));
        return mapToDTO(plant);
    }

    @Override
    public PlantDTO updatePlant(Long plantId, PlantDTO plantDTO, MultipartFile file) throws IOException {
        Plant plant = plantRepo.findById(plantId)
                .orElseThrow(() -> new RuntimeException("Plant not found with id: " + plantId));

        plant.setPlantName(plantDTO.getPlantName());
        plant.setDescription(plantDTO.getDescription());
        plant.setPrice(plantDTO.getPrice());
        plant.setSpecialPrice(plantDTO.getSpecialPrice());
        plant.setQuantity(plantDTO.getQuantity());

        if (plantDTO.getCategoryId() != null) {
            Category category = categoryRepo.findById(plantDTO.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            plant.setCategory(category);
        }

        if (file != null && !file.isEmpty()) {
            String fileName = fileService.uploadImage(path, file);
            plant.setImage(fileName);
        }

        Plant updatedPlant = plantRepo.save(plant);
        return mapToDTO(updatedPlant);
    }

    @Override
    public String deletePlant(Long plantId) {
        Plant plant = plantRepo.findById(plantId)
                .orElseThrow(() -> new RuntimeException("Plant not found"));
        plantRepo.delete(plant);
        return "Plant deleted successfully";
    }

    // --- HELPER METHOD: THE FIX ---
    // This manually ensures categoryId is never null
    private PlantDTO mapToDTO(Plant plant) {
        PlantDTO dto = modelMapper.map(plant, PlantDTO.class);

        if (plant.getCategory() != null) {
            dto.setCategoryId(plant.getCategory().getCategoryId());
            dto.setCategoryName(plant.getCategory().getCategoryName());
        }

        if (plant.getSeller() != null) {
            dto.setSellerName(plant.getSeller().getUsername()); // Assuming you have this field
        }

        return dto;
    }
}