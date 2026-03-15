package com.greendash.backend.service.impl;

import com.greendash.backend.service.FileService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileServiceImpl implements FileService {

    @Override
    public String uploadImage(String path, MultipartFile file) throws IOException {
        // 1. Get original name
        String name = file.getOriginalFilename();

        // 2. Generate random UUID to prevent duplicate overrides
        String randomID = UUID.randomUUID().toString();
        String fileName1 = randomID.concat(name.substring(name.lastIndexOf(".")));

        // 3. Create full path
        String filePath = path + File.separator + fileName1;

        // 4. Create folder if not exists
        File f = new File(path);
        if (!f.exists()) {
            f.mkdir();
        }

        // 5. Copy file
        Files.copy(file.getInputStream(), Paths.get(filePath));

        return fileName1;
    }

    @Override
    public InputStream getResource(String path, String fileName) throws FileNotFoundException {
        String fullPath = path + File.separator + fileName;
        InputStream is = new FileInputStream(fullPath);
        return is;
    }
}