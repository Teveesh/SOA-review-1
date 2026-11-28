package com.klu.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.klu.entity.Addition;
import com.klu.service.AdditionService;

@RestController
@RequestMapping("/add")
public class AdditionController {

    @Autowired
    private AdditionService service;

    @GetMapping("/{a}/{b}")
    public Addition add(@PathVariable int a,
                        @PathVariable int b){

        return service.add(a,b);

    }

}