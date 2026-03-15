package com.greendash.backend.controller;

import com.greendash.backend.model.Order;
import com.greendash.backend.model.OrderItem;
import com.greendash.backend.repository.OrderRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.awt.Color;
import java.io.IOException;

@RestController
@RequestMapping("/api/invoice")
public class InvoiceController {

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/download/{orderId}")
    public void exportToPDF(HttpServletResponse response, @PathVariable Long orderId) throws IOException {
        response.setContentType("application/pdf");
        String headerKey = "Content-Disposition";
        String headerValue = "attachment; filename=GreenDash_Invoice_" + orderId + ".pdf";
        response.setHeader(headerKey, headerValue);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, response.getOutputStream());

        document.open();

        // 1. Header
        Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
        fontTitle.setSize(18);
        fontTitle.setColor(new Color(45, 106, 79)); // Green
        Paragraph p = new Paragraph("GreenDash Invoice", fontTitle);
        p.setAlignment(Paragraph.ALIGN_CENTER);
        document.add(p);

        // 2. Order Info
        Font fontInfo = FontFactory.getFont(FontFactory.HELVETICA);
        document.add(new Paragraph("\nOrder ID: #" + order.getOrderId(), fontInfo));
        document.add(new Paragraph("Date: " + order.getOrderDate(), fontInfo));
        document.add(new Paragraph("Customer Email: " + order.getEmail(), fontInfo));
        document.add(new Paragraph("Total Amount: Rs. " + order.getTotalAmount(), fontInfo));
        document.add(new Paragraph("\n"));

        // 3. Items Table
        PdfPTable table = new PdfPTable(3);
        table.setWidthPercentage(100f);
        table.setWidths(new float[] {4.0f, 2.0f, 2.0f});

        // Header
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(new Color(45, 106, 79));
        cell.setPadding(5);
        Font fontHeader = FontFactory.getFont(FontFactory.HELVETICA);
        fontHeader.setColor(Color.WHITE);

        cell.setPhrase(new Phrase("Plant Name", fontHeader));
        table.addCell(cell);

        cell.setPhrase(new Phrase("Quantity", fontHeader));
        table.addCell(cell);

        cell.setPhrase(new Phrase("Price", fontHeader));
        table.addCell(cell);

        // Rows
        for (OrderItem item : order.getOrderItems()) {
            table.addCell(item.getPlant().getPlantName());
            table.addCell(String.valueOf(item.getQuantity()));
            table.addCell("Rs. " + item.getSubTotal());
        }

        document.add(table);

        // 4. Footer
        Paragraph footer = new Paragraph("\nThank you for shopping green!", fontInfo);
        footer.setAlignment(Paragraph.ALIGN_CENTER);
        document.add(footer);

        document.close();
    }
}