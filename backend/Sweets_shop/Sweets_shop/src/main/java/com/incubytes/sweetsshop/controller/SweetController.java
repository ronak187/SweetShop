package com.incubytes.sweetsshop.controller;
import com.incubytes.sweetsshop.repository.SweetRepository;
import com.incubytes.sweetsshop.model.Sweet;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sweets")
public class SweetController {

    @Autowired
    private SweetRepository sweetRepository;

    // POST /api/sweets: Add a new sweet
    // In SweetController.java, replace the old addSweet method with this one
    @PostMapping
    public ResponseEntity<Sweet> addSweet(@RequestBody Sweet sweet) {
        Sweet savedSweet = sweetRepository.save(sweet);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedSweet);
    }

    // GET /api/sweets: View a list of all available sweets
    @GetMapping
    public ResponseEntity<List<Sweet>> getAllSweets() {
        List<Sweet> sweets = sweetRepository.findAll();
        return ResponseEntity.ok(sweets);
    }

    // GET /api/sweets/search: Search for sweets
    @GetMapping("/search")
    public ResponseEntity<List<Sweet>> searchSweets(@RequestParam String name) {
        List<Sweet> sweets = sweetRepository.findByNameContainingIgnoreCase(name);
        return ResponseEntity.ok(sweets);
    }

    // PUT /api/sweets/{id}: Update a sweet's details
    @PutMapping("/{id}")
    public ResponseEntity<Sweet> updateSweet(@PathVariable String id, @RequestBody Sweet sweetDetails) {
        // Find the existing sweet in the database by its ID
        return sweetRepository.findById(id)
                .map(existingSweet -> {
                    // Update the fields of the existing sweet with the new details
                    existingSweet.setName(sweetDetails.getName());
                    existingSweet.setCategory(sweetDetails.getCategory());
                    existingSweet.setPrice(sweetDetails.getPrice());
                    existingSweet.setQuantity(sweetDetails.getQuantity());
                    existingSweet.setImage(sweetDetails.getImage());

                    // Save the updated sweet back to the database
                    Sweet updatedSweet = sweetRepository.save(existingSweet);
                    return ResponseEntity.ok(updatedSweet);
                })
                // If no sweet is found with that ID, return a 404 Not Found error
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/sweets/{id}: Delete a sweet (Admin only)
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSweet(@PathVariable String id) {
        // We'll add a check here later to see if the sweet exists first,
        // but for now, we'll just call the delete method.
        sweetRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }


    // POST /api/sweets/{id}/purchase: Purchase a sweet
//    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/purchase")
    public ResponseEntity<?> purchaseSweet(@PathVariable String id) {
        // 1. Find the sweet by its ID
        Optional<Sweet> sweetOptional = sweetRepository.findById(id);

        // 2. Handle the case where the sweet is not found
        if (sweetOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Sweet sweet = sweetOptional.get();

        // 3. Check if the sweet is in stock
        if (sweet.getQuantity() > 0) {
            // 4. If in stock, decrease quantity by 1 and save
            sweet.setQuantity(sweet.getQuantity() - 1);
            sweetRepository.save(sweet);
            return ResponseEntity.ok().build(); // Return 200 OK for success
        } else {
            // 5. If out of stock, return an error
            return ResponseEntity.badRequest().body("Sweet is out of stock");
        }
    }

    // POST /api/sweets/{id}/restock: Restock a sweet (Admin only)
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/restock")
    public ResponseEntity<Sweet> restockSweet(@PathVariable String id, @RequestParam int amount) {
        // 1. Find the sweet by its ID
        Optional<Sweet> sweetOptional = sweetRepository.findById(id);

        // 2. Handle the case where the sweet is not found
        if (sweetOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Sweet sweet = sweetOptional.get();

        // 3. Increase the quantity by the given amount and save
        sweet.setQuantity(sweet.getQuantity() + amount);
        Sweet restockedSweet = sweetRepository.save(sweet);

        // 4. Return the updated sweet
        return ResponseEntity.ok(restockedSweet);
    }
}
