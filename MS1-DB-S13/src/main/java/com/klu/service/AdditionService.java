package com.klu.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.klu.entity.Addition;
import com.klu.repository.AdditionRepository;

@Service
public class AdditionService {

    @Autowired
    private AdditionRepository repository;

    public Addition add(int a,int b) {

        Addition addition=new Addition();

        addition.setNumber1(a);
        addition.setNumber2(b);
        addition.setResult(a+b);

        return repository.save(addition);

    }

}