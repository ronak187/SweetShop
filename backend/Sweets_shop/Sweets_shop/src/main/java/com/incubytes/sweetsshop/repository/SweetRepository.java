package com.incubytes.sweetsshop.repository;

import com.incubytes.sweetsshop.model.Sweet;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface SweetRepository extends MongoRepository<Sweet, String> {

    // This will help us with the search functionality later
    List<Sweet> findByNameContainingIgnoreCase(String name);
}
