package com.incubytes.sweetsshop.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "sweets")
public class Sweet {

    @Id
    private String id;

    private String name;
    private String category;
    private double price;
    private int quantity; // This is the quantity in stock
    private String image;
}
