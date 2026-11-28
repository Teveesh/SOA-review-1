package com.klu.entity;

import jakarta.persistence.*;

@Entity
@Table(name="addition")
public class Addition {

    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    private int number1;
    private int number2;
    private int result;

    public Addition() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id=id;
    }

    public int getNumber1() {
        return number1;
    }

    public void setNumber1(int number1) {
        this.number1=number1;
    }

    public int getNumber2() {
        return number2;
    }

    public void setNumber2(int number2) {
        this.number2=number2;
    }

    public int getResult() {
        return result;
    }

    public void setResult(int result) {
        this.result=result;
    }

}