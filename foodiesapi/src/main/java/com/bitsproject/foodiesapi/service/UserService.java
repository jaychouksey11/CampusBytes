package com.bitsproject.foodiesapi.service;

import com.bitsproject.foodiesapi.io.UserRequest;
import com.bitsproject.foodiesapi.io.UserResponse;

public interface UserService {

    UserResponse registerUser(UserRequest request);

    String findByUserId();
}
