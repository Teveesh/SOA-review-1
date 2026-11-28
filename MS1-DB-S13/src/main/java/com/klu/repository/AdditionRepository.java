package com.klu.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.klu.entity.Addition;

public interface AdditionRepository extends JpaRepository<Addition,Long>{

}