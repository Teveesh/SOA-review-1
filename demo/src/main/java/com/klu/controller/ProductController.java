package com.klu.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ProductController {

    @GetMapping("/test")
    public String test() {
        return "Backend is working 🚀";
    }
}